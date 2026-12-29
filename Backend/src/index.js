import dotenv from "dotenv"
import http from "http"
import connectDB from "./db/index.js";
import { app } from "./app.js"
import { initSocket } from "./socket.js"


dotenv.config({
    path: './env'
})

connectDB()

.then(()=>{
    const server = http.createServer(app)
    initSocket(server)

    server.listen(process.env.PORT, ()=> {
        console.log(`SURVER IS START:${process.env.PORT}`);
        
    })
})

.catch((err)=> {
    console.log("ERROR IS NOT CONNECTED",err);
    
})