"use client"
import { setownerorders } from '@/redux/ownerslice'
import { setuserorders } from '@/redux/userslice'
import axios from 'axios'
import React, { useEffect } from 'react'
import { useDispatch } from 'react-redux'

function useGetownerorders() {
  const dispatch = useDispatch()
  async function orders() {
    try {
      const { data } = await axios.get("/api/getownerorders")
      console.log(data.orders)
      dispatch(setownerorders(data.orders))
    } catch (err) {
      console.log(err)
    }
  }
  useEffect(() => {
    orders()
  }, [])
}

export default useGetownerorders