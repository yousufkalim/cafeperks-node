const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const Pusher = require("pusher");
const chatModel = require("../models/chat");
const fs = require("fs");
const { nextTick } = require("process");
const { appId, key, secret, cluster } = require("../config.json");

const Tables = db.Tables;
const Chat = db.Chat;
module.exports = {
  getAll,
  getByResturentId,
  getById,
  create,
  update,
  delete: _delete,
  assignTable,
  unAssignTable,
  unAssignAfterInterval,
};

const pusher = new Pusher({
  appId,
  key,
  secret,
  cluster,
  useTLS: true,
});

async function getAll(req, res, next) {
  try {
    const data = await Tables.find()
      .populate("resturant_id")
      .populate("users_id")
      .exec();
    res.json({ status: 200, tableData: data });
  } catch (err) {
    next(err);
  }
}

async function getById(req, res, next) {
  try {
    user = await Tables.findById(req.params.id).populate("resturant_id").exec();
    user ? res.json(user) : res.sendStatus(404);
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const params = req.body;

    const tableData = await Tables.find({
      resturant_id: params.resturant_id,
    }).where({ table_number: params.table_number });

    if (tableData === null || tableData.length === 0) {
      const table = new Tables(req.body);

      // save user
      const tables = await table.save();

      res.json({
        status: "200",
        message: "successfully register",
        resturantData: tables,
      });
    } else throw "Table Number Already Exists";
  } catch (err) {
    next(err);
  }
}
async function update(req, res, next) {
  try {
    const user = await Tables.findById(req.params.id);

    // // console.log("Working", userParam.qrCode);
    // var base64Data = userParam.qrCode.replace(/^data:image\/png;base64,/, "");

    // const fileName = `uploads/qrCodes/${Date.now()}-qrCode.png`;

    // const qrCode = fs.writeFile(fileName, base64Data, "base64", function (err) {
    //   return;
    // });

    user.qrCode = req.body.qrCode;

    await user.save();
    res.json({});
  } catch (err) {
    next(err);
  }
}

async function removeAllAssignedTables(id, userParam) {
  const allTables = await Tables.find({ users_id: userParam.user_id });

  allTables.forEach(async (element) => {
    const isAssigned = await Tables.findOne({ users_id: element.users_id }); //check if user is already assigned to this table
    if (isAssigned != null) {
      isAssigned.users_id.map(async (item, index) => {
        if (userParam.user_id == element.users_id[index]) {
          isAssigned.users_id.splice(index, 1);
          isAssigned.chats_id.splice(index, 1);
          await isAssigned.save();
        }
      });
    }
  });

  const chat = await Chat.findOne({ user_id: userParam.user_id });
  if (chat != null) await chat.remove();
}

// function to unsassign a table
async function unAssignTable(req, res, next) {
  try {
    //    const user = await Tables.findById(id);
    const table = await Tables.findById(req.params.id); //check if user is already assigned to this table
    if (table != null) {
      // check if user is currently not assigned to this table
      table.users_id.map(async (item, index) => {
        if (item == req.body.user_id) {
          table.users_id.splice(index, 1);
          table.chats_id.splice(index, 1);
          await table.save();
        }
      });
      //    user.users_id.push(userParam.user_id); // only then assign table
    }
    const chat = await Chat.findOne({ user_id: req.body.user_id });
    if (chat != null) await chat.remove();
    pusher.trigger("my-channel", "table-un-assigned", {
      message: table,
    });
    res.json({ data: table });
  } catch (err) {
    next(err);
  }
}

// function to unsassign a table
async function unAssignAfterInterval(req, res, next) {
  try {
    //    const user = await Tables.findById(id);
    const table = await Tables.findById(req.params.id); //check if user is already assigned to this table
    if (table != null) {
      // check if user is currently not assigned to this table
      table.users_id.map(async (item, index) => {
        if (item == req.body.user_id) {
          setTimeout(async () => {
            console.log("called");
            table.users_id.splice(index, 1);
            table.chats_id.splice(index, 1);
            await table.save();

            const chat = await Chat.findOne({ user_id: req.body.user_id });
            if (chat != null) await chat.remove();
            pusher.trigger("my-channel", "table-un-assigned", {
              message: table,
            });
            res.json({ data: table });
          }, 3600000);
        }
      });
      //    user.users_id.push(userParam.user_id); // only then assign table
    }
  } catch (err) {
    next(err);
  }
}

// function to assign table to user with user id
async function assignTable(req, res, next) {
  try {
    console.log(req.body);
    const user = await Tables.findById(req.params.id)
      .populate("resturant_id")
      .populate("users_id")
      .populate("chats_id")
      .exec();
    const isUserAssigned = await Tables.findById(req.params.id).where({
      users_id: req.body.user_id,
    }); //check if user is already assigned to this table

    if (isUserAssigned === null) {
      // check if user is currently not assigned to this table
      await removeAllAssignedTables(req.params.id, req.body); // remove any previously assigned tables
      user.users_id.push(req.body.user_id); // only then assign table
      const chatData = {
        table_id: req.params.id,
        restaurant_id: user.resturant_id.id,
        user_id: req.body.user_id,
      };
      const chatObj = new Chat(chatData);
      console.log(chatObj);
      const chat = await chatObj.save();
      user.chats_id.push(chat.id);

      //console.log('\n user inside \n'+JSON.stringify(user,null,2));
    }
    await user.save();
    console.log("\n user outside \n" + JSON.stringify(user, null, 2));
    await unAssignAfterInterval(req.params.id, req.body);
    pusher.trigger("my-channel", "table-assigned", {
      message: user,
    });
    //unAssignAfterInterval(id, userParam);
    data = user
      .populate("resturant_id")
      .populate("users_id")
      .populate("chats_id")
      .execPopulate();

    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function _delete(req, res, next) {
  try {
    await Tables.findByIdAndRemove(req.params.id);
    res.json({});
  } catch (err) {
    next(err);
  }
}

async function getByResturentId(req, res, next) {
  try {
    data = await Tables.find({ resturant_id: req.params.id })
      .populate("resturant_id")
      .populate("users_id")
      .populate("chats_id")
      .exec();

    res.json({ status: 200, tableData: data });
  } catch (err) {
    next(err);
  }
}
