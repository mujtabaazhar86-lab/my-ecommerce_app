"use client"
import { setdeliveryorders } from '@/redux/deliveryslice'
import axios from 'axios'
import React, { useEffect } from 'react'
import { useDispatch } from 'react-redux'

function useGetdeliveryassignments() {
  const dispatch = useDispatch()
  const getorders = async () => {
    try {
      const {data} = await axios.get("/api/getdeliveryorders")
      dispatch(setdeliveryorders(data.orders))
      console.log(data)
    } catch (err) {
      console.log(err)
    }
  }
  useEffect(() => {
    getorders()
  },[])
}

export default useGetdeliveryassignments