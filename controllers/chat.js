const config = require("../config.json");
const db = require("../helpers/db");
const Chat = db.Chat;
module.exports = {
  getAll,
  getById,
  markAsRead,
  create,
  sendMessage,
  unreadCount,
  unreadCountUser,
  update,
  _delete,
};
const socket = require("../server");

async function getAll(req, res, next) {
  try {
    const message = await Chat.find();
    res.json(message);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function getById(req, res, next) {
  try {
    let message = await Chat.findById(req.params.id)
      .populate("restaurant_id")
      .populate("user_id")
      .exec();
    message.messages.map((item, index) => {
      if (!item.isRead) {
        message.messages[index].isRead = true;
      }
    });
    message.markModified("messages");
    const data = await message.save();
    message ? res.json(message) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function markAsRead(req, res, next) {
  try {
    console.log("here");
    let message = await Chat.findById(req.params.id);
    message.messages.map((item, index) => {
      if (!item.isRead) {
        //chat.messages[index].isRead = true;
        item.isRead = true;
      }
    });
    console.log(JSON.stringify(message, null, 2));
    message.markModified("messages");
    const data = await message.save();
    message ? res.json(message) : res.sendStatus(404);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function unreadCount(req, res, next) {
  try {
    let chat = await Chat.find({ restaurant_id: req.params.id });
    let message = 0;
    if (chat.length != 0) {
      for (let i = 0; i < chat.length; i++) {
        for (let j = 0; j < chat[i].messages.length; j++) {
          if (!chat[i].messages[j].isRead) ++message;
        }
      }
    }
    res.json(message);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function unreadCountUser(req, res, next) {
  try {
    let chat = await Chat.find({ user_id: req.params.id });
    let message = 0;
    if (chat.length != 0) {
      for (let i = 0; i < chat.length; i++) {
        for (let j = 0; j < chat[i].messages.length; j++) {
          if (!chat[i].messages[j].isRead) ++message;
        }
      }
    }
    res.json(message);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function sendMessage(req, res, next) {
  try {
    const params = req.body;
    const chatObj = await Chat.findById(params.chat_id);
    const message = {
      message: params.message,
      from: params.from,
      date: Date().toString(),
      isRead: false,
    };
    chatObj.messages.push(message);
    await chatObj.save();
    message.restaurant_id = chatObj.restaurant_id;
    message.user_id = chatObj.user_id;

    if (socket.socket) {
      console.log("Socket ------> ", params.chat_id, message);
      socket.io.emit(params.chat_id, message);
      socket.io.emit("table-assigned", message);
    }

    // return chatObj;
    res.json({
      status: "200",
      message: "Added successfully",
      message: chatObj,
    });
    // let userParams= userParam.body
    // const order = new Chat(
    //     userParams
    // );
    // // save user
    // const orderData = await order.save();
    // return orderData;
  } catch (err) {
    res.status(500).json(err);
  }
}

async function create(req, res, next) {
  try {
    let userParams = req.body;
    const order = new Chat(userParams);
    // save user
    const message = await order.save();
    res.json({ status: "200", message: "Added successfully", message });
  } catch (err) {
    res.status(500).json(err);
  }
}
async function update(req, res, next) {
  try {
    const doc = await Chat.findById(req.params.id);
    res.json(doc);
  } catch (err) {
    res.status(500).json(err);
  }
}

async function _delete(req, res, next) {
  try {
    await Chat.findByIdAndRemove(req.params.id);
    res.json({ message: "Chat deleted" });
  } catch (err) {
    res.status(500).json(err);
  }
}
