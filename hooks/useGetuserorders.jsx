
"use client"
import { setuserorders } from '@/redux/userslice'
import axios from 'axios'
import React, { useEffect } from 'react'
import { useDispatch } from 'react-redux'

function useGetuserorders() {
  const dispatch = useDispatch()
  async function orders() {
    try {
      const {data} = await axios.get("/api/getuserorders")
      console.log("=================",data)
      dispatch(setuserorders(data.orders))

    } catch (err) {
      console.log(err)
    }
  }
  useEffect(() => {
    orders()
  },[])
} 

export default useGetuserorders