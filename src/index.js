import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./db/index.js";

dotenv.config({
    path :"./.env"
})

//importing port
const port = process.env.PORT || 3000;

//creating server and connecting mongodb
connectDB()
    .then(() => {
        app.listen(port, ()=>{
         console.log(`Example is listening to port http://localhost:${port}`)
        })
    })
    .catch((err) =>{
        console.error("mongodb connection error", err);
        process.exit(1);
    })
