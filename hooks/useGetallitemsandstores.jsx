"use client";
import { setallitems, setallstores } from '@/redux/userslice';
import axios from 'axios';
import React, { useEffect } from 'react'
import { useDispatch } from 'react-redux';

function useGetallitemsandstores() {
  const dispatch = useDispatch()
  const getdata = async () => {
    const {data} = await axios.get("/api/getallitemsandstores")
    console.log(data)
    dispatch(setallitems(data.items))
    dispatch(setallstores(data.stores))
  }
  useEffect(() => {
    getdata()
  },[])
}

export default useGetallitemsandstores