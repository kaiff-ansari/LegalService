import dotenv from 'dotenv';
import connectDB from './src/config/db.js';
import app from './app.js';

dotenv.config();

connectDB();

app.listen(5000, () =>{
    console.log("Server is running on port 5000")
})