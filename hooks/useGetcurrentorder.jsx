"use client"
import { setcurrentorder } from '@/redux/deliveryslice'
import axios from 'axios'
import React, { useEffect } from 'react'
import { useDispatch } from 'react-redux'

function useGetcurrentorder() {
  const dispatch = useDispatch()
  const getorder = async () => {
    try {
      const {data} = await axios.get("/api/getcurrentorder")
      console.log(data)
      dispatch(setcurrentorder(data.currentorder))
    } catch (error) {
      console.log(error)
    }
    
  }
  useEffect(() => {
    getorder()
  },[])
}

export default useGetcurrentorder