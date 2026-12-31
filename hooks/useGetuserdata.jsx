"use client"
import { setuser } from '@/redux/userslice'
import axios from 'axios'
import React, { useEffect } from 'react'
import { useDispatch } from 'react-redux'

function useGetuserdata() {
  const dispatch = useDispatch()
  const getuser = async () => {
    const {data} = await axios.get("/api/getuser")
    console.log(data)
    dispatch(setuser(data.user))
  }
  useEffect(() => {getuser()},[])
}

export default useGetuserdata