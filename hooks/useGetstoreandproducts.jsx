"use client"
import { setproducts, setstore } from '@/redux/ownerslice'
import axios from 'axios'
import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

function useGetstoreandproducts() {
  const dispatch = useDispatch()
  const {user} = useSelector(state => state.user)
  const getstoreanditems = async () => {
    const {data} = await axios.get("/api/getstoreandproducts")
    dispatch(setstore(data.store))
    dispatch(setproducts(data.products || []))
    console.log("-----------------------",data)
  }
  useEffect(() => {
    getstoreanditems()
  },[user])
}

export default useGetstoreandproducts