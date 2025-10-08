const port = 4000;
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const jwt = require ("jsonwebtoken");
const multer = require ("multer");
const path = require ("path");
const cors = require ("cors");

app.use(express.json());
app.use(cors());

// Database connet with mongodb
mongoose.connect("mongodb+srv://zaroontahir51:Zaroon1234@cluster0.yeylp5o.mongodb.net/e-commerce");

// API creation

app.get("/",(req,res)=>{
  res.send("Express App is Running")
})

// Image Storage Engine

const storage = multer.diskStorage({
  destination: './upload/images',
  filename:(req,file,cb)=>{
    return cb(null,`${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`)
  }
})

const upload = multer({storage:storage})

// Creating Upload Endpoint for images

app.use('/images',express.static('upload/images'))

app.post("/upload",upload.single('product'),(req,res)=>{
    res.json({
      success:1,
      image_url:`http://localhost:${port}/images/${req.file.filename}`
    })
})

// Schema for Creating Products

const Product = mongoose.model("Product",{
  id:{
    type: Number,
    required:true,
  },
  name:{
    type:String,
    required:true,
  },
  image:{
    type:String,
    required:true,
  },
  category:{
    type:String,
    required:true,
  },
  new_price:{
    type: Number,
    required:true,
  },
  old_price:{
    type: Number,
    required:true,
  },
  date:{
    type:Date,
    default:Date.now,
  },
  available:{
    type:Boolean,
    default:true,
  },
})

app.post('/addproduct',async(req,res)=>{
  let products = await Product.find({});
  let id;
  if(products.length>0)
  {
    let last_product_array = products.slice(-1);
    let last_product = last_product_array[0];
    id = last_product.id+1;
  }
  else{
    id=1;
  }
  const product = new Product({
    id:id,
    name:req.body.name,
    image:req.body.image,
    category:req.body.category,
    new_price:req.body.new_price,
    old_price:req.body.old_price,
  });
  console.log(product);
  await product.save();
  console.log("Saved");
  res.json({
    success:true,
    name:req.body.name,
  })
})

// Creating API for deleting Products

app.post('/removeproduct', async (req, res) => {
  try {
    const id = Number(req.body.id); // convert to number
    if (!id) {
      return res.status(400).json({ success: false, message: 'Product ID required' });
    }

    const deletedProduct = await Product.findOneAndDelete({ id });
    if (!deletedProduct) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    console.log("Removed:", deletedProduct.name);
    res.json({ success: true, message: 'Product removed successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
});


// Creating API for getting all products

app.get('/allproducts',async (req,res)=>{
  let products = await Product.find({});
  console.log("All Products Fetched");
  res.send(products);
})

//Creatinh schema for user model

const Users = mongoose.model('Users',{
  name:{
    type:String,
    },
    email:{
      type:String,
      unique:true,
    },
    password:{
      type:String,
    },
    cartData:{
      type:Object,
    },
    date:{
      type:Date,
      default:Date.now,
    }
})

// Creating Endpoint for registering the user
app.post('/signup',async (req,res)=>{

  let check = await Users.findOne({email:req.body.email});
  if (check) {
    return res.status(400).json({success:false,errors:"existing user found"})
  }
  let cart = {};
  for (let i=0; i<300; i++){
      cart[i]=0;
  }
   const user = new Users({
    name:req.body.username,
    email:req.body.email,
    password:req.body.password,
    cartData:cart,
   })

   await user.save();

   const data = {
    user:{
      id:user.id
    }
   }

   const token = jwt.sign(data,'secret_ecom');
   res.json({success:true,token})
})

// Creating endpoint for user login
app.post('/login',async(req,res)=>{
  let user = await Users.findOne({email:req.body.email});
  if(user){
    const passCompare = req.body.password === user.password;
    if (passCompare) {
      const data = {
        user:{
          id:user.id
        }
      }
      const token = jwt.sign(data,'secret_ecom');
      res.json({success:true,token});
    }
    else{
      res.json({success:false,errors:"Wrong Password"});
    }
  }
  else{
    res.json({success:false,errors:"Wrong Email Id"})
  }
})

// creating endpoint for newcollection data
app.get('/newcollection',async (req,res)=>{
  let products = await Product.find({});
  let newcollection = products.slice(1).slice(-8);
  console.log("NewCollection Fetched");
  res.send(newcollection);
})

// creating endpoint for popular in women section
app.get('/popularinwomen',async (req,res)=>{
  let products = await Product.find({category:"women"});
  let popular_in_women = products.slice(0,4);
  console.log("Popular in women fetched");
  res.send(popular_in_women);
})
  
// Middleware to verify token
const fetchUser = async (req, res, next) => {
  const token = req.header('auth-token');
  if (!token) {
    return res.status(401).json({ errors: "Please authenticate using valid token" });
  }
  try {
    const data = jwt.verify(token, 'secret_ecom');
    req.user = data.user;
    next();
  } catch (error) {
    res.status(401).json({ errors: "Please authenticate using a valid token" });
  }
};

// Endpoint for adding products in cartdata
app.post('/addtocart', fetchUser, async (req, res) => {
  try {
    let userData = await Users.findOne({ _id: req.user.id });

    // Ensure cartData exists
    if (!userData.cartData) {
      userData.cartData = {};
    }

    // Initialize if not exists
    if (!userData.cartData[req.body.itemId]) {
      userData.cartData[req.body.itemId] = 0;
    }

    // Add item to cart
    userData.cartData[req.body.itemId] += 1;

    await Users.findOneAndUpdate(
      { _id: req.user.id },
      { cartData: userData.cartData }
    );

    res.json({
      success: true,
      message: "Item added to cart",
      cartData: userData.cartData,
    });
  } catch (error) {
    console.error("Error adding to cart:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


// ✅ Endpoint for removing products from cartdata
app.post('/removefromcart', fetchUser, async (req, res) => {
  try {
    let userData = await Users.findOne({ _id: req.user.id });

    // Ensure cartData exists
    if (!userData.cartData) {
      userData.cartData = {};
    }

    // Check if item exists and quantity > 0
    if (userData.cartData[req.body.itemId] && userData.cartData[req.body.itemId] > 0) {
      userData.cartData[req.body.itemId] -= 1;
    } else {
      userData.cartData[req.body.itemId] = 0;
    }

    await Users.findOneAndUpdate(
      { _id: req.user.id },
      { cartData: userData.cartData }
    );

    res.json({
      success: true,
      message: "Item removed from cart",
      cartData: userData.cartData,
    });
  } catch (error) {
    console.error("Error removing from cart:", error);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// creating endpoint to get cartdata
app.post('/getcart',fetchUser,async (req,res)=>{
  console.log("GetCart");
  let userData = await Users.findOne({_id:req.user.id});
  res.json(userData.cartData);
})

app.listen(port,(error)=>{
  if(!error) {
    console.log("Server Running on Port"+ port)
  }
  else{
    console.log("Error :"+error)
  }
})