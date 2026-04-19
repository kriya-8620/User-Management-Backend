import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const userSchema = new mongoose.Schema({
          username:{
                   type:String,
                   required:true,
                   unique:true,
                   lowercase:true,
                   trim:true,
                   index:true,

                  },
       
            email:{
                   type:String,
                   required:true,
                   unique:true,
                   lowercase:true,
                   trim:true,
                   
                },
           password:{
                     type:String,
                     required:[true,"Password is required"]
                   },

         isVerified: {
                  type: Boolean,
                  default: false
          },

          emailVerificationToken: 
                              {
                               type:String,
                      },
         emailVerificationExpiry: {
                                  type:Date,
         },

           refreshToken:{
                          type:String
                        },


      


},
 { timestamps: true }
);
// Encrypted The Password before saving in Database
userSchema.pre("save",async function(){

    if(!this.isModified("password")) return ;
    this.password=await bcrypt.hash(this.password,10);
    })

userSchema.methods.generateEmailVerificationToken =function () {

    const verificationToken =crypto.randomBytes(32).toString("hex");

    const hashedToken =
        crypto
            .createHash("sha256")
            .update(verificationToken)
            .digest("hex");

    this.emailVerificationToken = hashedToken;

    this.emailVerificationExpiry =
        Date.now() + 10 * 60 * 1000;

    return verificationToken;
    
};

userSchema.methods.isPasswordCorrect = async function(password)
{
return await bcrypt.compare(password,this.password);
}
/*

userSchema.methods.generateAccessToken=function(){
    return jwt.sign(
        {
            _id:this._id,
            email:this.email,
            username:this.username,
         
            role: this.role,
            
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn:process.env.ACCESS_TOKEN_EXPIRY
        }
    )
    
}
userSchema.methods.generateRefreshToken= function(){

    return jwt.sign(
        {
            _id:this._id,
            
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn:process.env.REFRESH_TOKEN_EXPIRY
        }
    )
}
*/
const User=mongoose.model("User",userSchema);

export default User;