import express from "express"


const app=express();



app.use(express.json({limit:"16kb"}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

import userRouter from "./routes/user.route.js";
// Routes Declaration
app.use("/api/v1/users",userRouter);



app.use((err, req, res, next) => {
  res.status(err.statusCode || 500).json({
    statusCode: err.statusCode || 500,
    success: false,
    message: err.message || "Internal Server Error",
    errors: err.errors || [],
    data: null
  });
});




export {app};