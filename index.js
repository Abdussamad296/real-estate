const express = require("express");
const app = express();
require('dotenv').config();

const connectDB = require("./config/db")
const port = process.env.PORT || 5000;

const authRoute = require('./routes/auth.routes');
const userRoute = require('./routes/user.routes');
const agentRouter = require("./routes/agent.routes");
const propertyRoute = require('./routes/property.routes')

app.use(express.json());

app.use('/api/users',userRoute);
app.use('/api/auth',authRoute);
app.use('/api/agents',agentRouter);
app.use('/api/property',propertyRoute);

connectDB();

app.get("/", (req, res) => {
    res.send({
        "success": true,
        "message": "Real Estate API is running"
    })
})

app.listen(port, () => {
  console.log(`server is running at ${port}`);
})