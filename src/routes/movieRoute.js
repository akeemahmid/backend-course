import express from 'express'

const router = express.Router()

router.get("/hello",(req, res)=>{
    res.json({
        message:'Just trying this out '
    })
})

export default router