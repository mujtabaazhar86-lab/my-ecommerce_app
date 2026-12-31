"use client"
import { setaddress } from '@/redux/userslice'
import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'

function useGetsetaddress() {
  
  const dispatch = useDispatch()
  const setloc = async () => {
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const lat = coords.latitude;
          const lon = coords.longitude;

          // Reverse geocoding
          const { data } = await axios.get(
            `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&apiKey=3184173fbeb640c9ae5835869ec2c563`
          );

          const address =
            data.features?.[0]?.properties?.formatted || "";
          console.log(lat,lon,address)
          // Save position in database
          const res = await axios.post("/api/setuserposition", {
            lat,
            lon,
            address,
          });
          console.log("==================",res.data)
          // Save position in Redux
          dispatch(
            setaddress({
              lat,
              lon,
              address,
            })
          );

        } catch (error) {
          console.log("Location error:", error);
        }
      },
      (error) => {
        console.log("Geolocation error:", error.message);
      }
    );
  };
  useEffect(() => {
    

    setloc();
  }, []);
}

export default useGetsetaddress