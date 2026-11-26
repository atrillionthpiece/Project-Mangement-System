import { url } from "inspector";
import mongoose, { Schema } from "mongoose";
import { type } from "os";
import { stringify } from "querystring";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const userschema = new Schema (
    {
        avatar: {
            type: {
                url: String,
                localPath:String,
            },
            default: {
                url: `https://placehold.co/200x200`,
                localPath: "",
            }
        },
        username:{
            type: String,
            index:true,
            lowercase: true,
            trim:true,
            unique: true,
            required: true,
            sparse: true
        },
        email:{
            type: String,
            unique:true,
            lowercase: true,
            trim:true,
            sparse: true
        },
        fullname: {
            type:  String,
            
        },
        password: {
            type: String,
            required: [true, "password is mandatory"]
        },
        isemailverified: {
            type: Boolean,
            default:  false,
        },
        refreshtoken: {
            type: String,
        },
        forgotpasswordtoken: { 
            type: String,
        },
        forgotpasswordexpiry: {
            type:  Date,
        },
        emailverificationtoken: {
            type:  String,
        },
        emailverificationexpiry: {
            type: Date,
        }
    }, {
        timestamps: true,
    }
)

userschema.pre("save", async function () {
  if (!this.isModified("password")) return ;
  this.password = await bcrypt.hash(this.password, 10);
});

userschema.methods.ispasswordcorrect = async function (password) {
  console.log("input:", JSON.stringify(password));
  console.log("stored:", this.password, "length:", this.password?.length);
  const result = await bcrypt.compare(password, this.password);
  console.log("result:", result);
  return result;
};

userschema.methods.generateAccessToken = function() {
    return jwt.sign(
        {
            _id: this._id,
            emial: this.email,
            username: this.username
        },
        process.env.ACCESS_TOKEN_SECRET,
        {expiresIn: process.env.ACCESS_TOKEN_EXPIRY}
    )
}

userschema.methods.generateRefreshToken = function() {
    return jwt.sign(
        {
            _id: this._id
        },
        process.env.REFRESH_TOKEN_SECRET,
        {expiresIn: process.env.REFRESH_TOKEN_EXPIRY}
    )
}

userschema.methods.generateTemporaryTokens = function () {
    const unhashedtoken = crypto.randomBytes(20).toString("hex")

    const hashedtoken = crypto
        .createHash("sha256")
        .update(unhashedtoken)
        .digest("hex")

    const tokenexpiry = Date.now() + (20*60*1000) //20 mins
    return {unhashedtoken, hashedtoken, tokenexpiry}
};


export const user = mongoose.model("user", userschema);
