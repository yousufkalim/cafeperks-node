const config = require("../config.json");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../helpers/db");
const chatModel = require("../models/chat");
const fs = require("fs");
const socket = require("../server");
const { nextTick } = require("process");

const Tables = db.Tables;
const Chat = db.Chat;
module.exports = {
  getAll,
  getByResturentId,
  getById,
  create,
  update,
  _delete,
  assignTable,
  unAssignTable,
  unAssignAfterInterval,
};

async function getAll(req, res, next) {
  try {
    const data = await Tables.find()
      .populate("resturant_id")
      .populate("users_id")
      .exec();
    res.json({ status: 200, tableData: data.reverse() });
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getById(req, res, next) {
  try {
    user = await Tables.findById(req.params.id).populate("resturant_id").exec();
    user ? res.json(user) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    const params = req.body;

    const tableData = await Tables.find({
      resturant_id: params.resturant_id,
    }).where({ table_number: params.table_number });

    if (tableData === null || tableData.length === 0) {
      if (req.file) {
        req.body = { ...req.body, qrCode: req.file.path };
      }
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
    res.status(500).json(err);
  }
}
async function update(req, res, next) {
  try {
    if (req.file) {
      req.body = { ...req.body, qrCode: req.file.path };
    }
    const updatedQR = await Tables.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(updatedQR);
  } catch (err) {
    res.status(500).json(err);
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
    if (socket.socket) {
      socket.socket.emit("table-un-assigned", {
        message: table,
      });
    }
    res.json({ data: table });
  } catch (err) {
    res.status(500).json(err);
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
            if (socket.socket) {
              socket.socket.emit("table-un-assigned", {
                message: table,
              });
            }
            res.json({ data: table });
          }, 3600000);
        }
      });
      //    user.users_id.push(userParam.user_id); // only then assign table
    } else throw "Table not found";
  } catch (err) {
    res.status(500).json(err);
  }
}

// function to assign table to user with user id
async function assignTable(req, res, next) {
  try {
    const user = await Tables.findById(req.params.id)
      .populate("resturant_id")
      .populate("users_id")
      .populate("chats_id")
      .exec();
    // const isUserAssigned = await Tables.findById(req.params.id).where({
    //   users_id: req.body.user_id,
    // }); //check if user is already assigned to this table

    await Chat.findOneAndRemove({ table_id: req.params.id });
    await Chat.findOneAndRemove({ user_id: req.body.user_id });

    // check if user is currently not assigned to this table
    // await removeAllAssignedTables(req.params.id, req.body); // remove any previously assigned tables
    user.users_id.push(req.body.user_id); // only then assign table-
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

    await Tables.findByIdAndUpdate(req.params.id, {
      $set: { users_id: [req.body.user_id], chats_id: [chat.id] },
    });

    console.log("\n user outside \n" + JSON.stringify(user, null, 2));
    await unAssignAfterInterval(req, res, next);
    if (socket.socket) {
      socket.socket.emit("table-assigned", {
        message: user,
      });
    }
    //unAssignAfterInterval(id, userParam);
    data = await user
      .populate("resturant_id")
      .populate("users_id")
      .populate("chats_id")
      .execPopulate();

    res.json(data);
  } catch (err) {
    console.log("error message: ", err);
    // console.log("Error ----> ", err);
    res.status(500).json(err);
  }
}

async function _delete(req, res, next) {
  try {
    await Tables.findByIdAndRemove(req.params.id);
    res.json({ message: "tables deleted" });
  } catch (err) {
    res.status(500).json(err);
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
    res.status(500).json(err);
  }
}
