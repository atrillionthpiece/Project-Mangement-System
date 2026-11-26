import ApiResponse from "../utils/apiresponse.js";
import asynchandler from "../utils/asynchandler.js";

/** 
const healthcheck =async (req, res,next) => {
   try {
        await  res.status(200)
                  .json(new ApiResponse(200, { message: "Server is running successfully" })
    );
   }catch(err){
    next(err)
   }
};
*/

const healthcheck = asynchandler(async (req, res)=> {
    res.status(200).json(new ApiResponse(200, {message: "server is running"}));
})

export default healthcheck;


