import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import bodyparser from 'body-parser';

// Load env variables
dotenv.config();

const app = express();
app.use(cors());
app.use(bodyparser.json())

// MongoDB connection
const url = process.env.MONGO_URI || 'mongodb://localhost:27017';
const client = new MongoClient(url);
const dbName = 'passop';

client.connect();

// Get all the passwords
app.get('/', async (req, res) => {
    const db = client.db(dbName);
    const collection = db.collection('passwords');
    const findResult = await collection.find({}).toArray();
    res.json(findResult)
})

// Save a password
app.post('/', async (req, res) => {
  const password = req.body;
    const db = client.db(dbName);
    const collection = db.collection('passwords');
    const findResult = await collection.insertOne(password);
    res.send({success :true,result:findResult});

})


// Delete a password
app.delete('/', async (req, res) => {
  const password = req.body;
  const db = client.db(dbName);
  const collection = db.collection('passwords');
  
  try {
    let findResult;
    
    // Check if this is a delete all request
    if (password.deleteAll) {
      findResult = await collection.deleteMany({});
      res.send({success: true, result: findResult, message: "All passwords deleted"});
    } else {
      // Delete single password
      findResult = await collection.deleteOne(password);
      if (findResult.deletedCount === 0) {
        res.status(404).send({success: false, message: "Password not found"});
      } else {
        res.send({success: true, result: findResult, message: "Password deleted"});
      }
    }
  } catch (error) {
    console.error("Delete error:", error);
    res.status(500).send({success: false, message: "Server error"});
  }
})
const port =5000
app.listen(port, () => {
    console.log(`Example app listening on http://localhost:${port}`)
})


