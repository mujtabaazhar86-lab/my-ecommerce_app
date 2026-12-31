"use client"
import useGetallitemsandstores from '@/hooks/useGetallitemsandstores'
import useGetcurrentorder from '@/hooks/useGetcurrentorder'
import useGetdeliveryassignments from '@/hooks/useGetdeliveryassignments'
import useGetownerorders from '@/hooks/useGetownerorders'
import useGetsetaddress from '@/hooks/useGetsetaddress'
import useGetstoreandproducts from '@/hooks/useGetstoreandproducts'
import useGetuserdata from '@/hooks/useGetuserdata'
import useGetuserorders from '@/hooks/useGetuserorders'
import axios from 'axios'
import { useSession } from 'next-auth/react'
import React, { useEffect } from 'react'

function UserUI() {
  const session = useSession()
  console.log(session)
  // useEffect(() => {
  //   const del = async () => {
  //     const data = await axios.get("/api/deletemodels?confirm=yes")
  //     console.log(data)
  //   }
  //   del()
  // },[])
  useGetuserdata()
  useGetstoreandproducts()
  useGetallitemsandstores()
  useGetuserorders()
  useGetownerorders()
  useGetdeliveryassignments()
  useGetsetaddress()
  useGetcurrentorder()
  return (
    <div></div>
  )
}

export default UserUI