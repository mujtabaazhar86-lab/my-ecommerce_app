

"use client";

import { FaLocationDot } from "react-icons/fa6";
import { FaSearch } from "react-icons/fa";
import { MdMyLocation } from "react-icons/md";
import { useEffect, useState } from "react";

import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { setaddress } from "@/redux/userslice";

const DEFAULT_LOCATION = [33.69159, 72.98044];
const GEO_API_KEY = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY;

// Updates the map when coordinates change
function Recenter({ location }) {
  const map = useMap();

  useEffect(() => {
    if (!location) return;

    map.setView(location, Math.max(map.getZoom(), 16), { animate: false });
  }, [map, location[0], location[1]]);

  return null;
}

export default function LocationMap({ onConfirm }) {
  const dispatch = useDispatch();

  const addressData = useSelector((state) => state.user.address);

  // Standardized Redux coordinates: lat and lon
  const [lat, lon] = (addressData?.position ?? []).map(Number);

  const validLocation =
    Number.isFinite(lat) &&
    Number.isFinite(lon) &&
    !(lat === 0 && lon === 0);

  const location = validLocation ? [lat, lon] : DEFAULT_LOCATION;

  const [inputaddress, setinputaddress] = useState(
    addressData?.address || ""
  );

  // Keep input synchronized when Redux address changes
  useEffect(() => {
    setinputaddress(addressData?.address || "");
  }, [addressData?.address]);

  // Reverse geocoding
  useEffect(() => {
    if (!validLocation || !GEO_API_KEY) return;

    let cancelled = false;

    async function getAddress() {
      try {
        const response = await axios.get(
          "https://api.geoapify.com/v1/geocode/reverse",
          {
            params: {
              lat,
              lon,
              format: "json",
              apiKey: "3184173fbeb640c9ae5835869ec2c563",
            },
          }
        );

        if (cancelled) return;

        const result = response.data?.results?.[0];

        const newAddress =
          result?.address_line2 ||
          result?.address_line1 ||
          "";

        if (newAddress && newAddress !== addressData?.address) {
          dispatch(
            setaddress({
              address: newAddress,
              lat,
              lon,
            })
          );
        }
      } catch (error) {
        console.error("Reverse geocoding error:", error);
      }
    }

    getAddress();

    return () => {
      cancelled = true;
    };
  }, [lat, lon, validLocation, dispatch]);

  // Update Redux when marker is dragged
  function onMarkerDrag(event) {  
    const { lat: newLat, lng: newLon } = event.target.getLatLng();

    dispatch(
      setaddress({
        address: addressData?.address, // keep the text until reverse geocoding updates it
        lat: newLat,
        lon: newLon,
      })
    );
  }

  // Get current device location
  function repoint() {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        dispatch(
          setaddress({
            ...addressData,
            lat,
            lon,
          })
        );
      },
      (error) => {
        console.error("Geolocation error:", error);
      }
    );
  }

  // Search address
  async function gotolocation() {
    if (!inputaddress.trim()) return;

    try {
      const response = await axios.get(
        "https://api.geoapify.com/v1/geocode/search",
        {
          params: {
            text: inputaddress,
            apiKey: GEO_API_KEY,
          },
        }
      );

      const result = response.data?.features?.[0]?.properties;

      if (!result) {
        alert("Location not found");
        return;
      }

      dispatch(
        setaddress({
          address: result.address_line2 || result.address_line1 || inputaddress,
          lat: result.lat,
          lon: result.lon,
        })
      );
    } catch (error) {
      console.error("Location search error:", error);
    }
  }

  return (
    <div className="w-full space-y-4">
      <section className="w-full max-w-5xl p-4 flex flex-col items-center gap-4">
        {/* Search bar */}
        <div className="w-full flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-2 border-gray-300 rounded-lg p-3">
          <div className="flex flex-1 min-w-0 items-center gap-2">
            <FaLocationDot size={20} />

            <input
              type="text"
              value={inputaddress}
              onChange={(e) => setinputaddress(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") gotolocation();
              }}
              className="outline-none w-full min-w-0 rounded-lg px-3 py-2 focus:ring-2 ring-blue-500"
              placeholder="Enter Your Address"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={gotolocation}
              className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600"
            >
              <FaSearch />
            </button>

            <button
              type="button"
              onClick={repoint}
              className="bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600"
            >
              <MdMyLocation />
            </button>
          </div>
        </div>

        {/* Map */}
        <div className="h-64 w-full rounded-lg overflow-hidden">
          <MapContainer
            center={DEFAULT_LOCATION}
            zoom={13}
            className="h-full w-full"
            scrollWheelZoom
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Recenter location={location} />

            <Marker
              position={location}
              draggable
              eventHandlers={{
                dragend: onMarkerDrag,
              }}
            >
              <Popup>Your Location</Popup>
            </Marker>
          </MapContainer>
        </div>
      </section>
    </div>
  );
}
// "use client";
// import { FaLocationDot } from "react-icons/fa6";
// import { FaSearch } from "react-icons/fa";
// import { MdMyLocation } from "react-icons/md";
// import { useEffect, useState } from "react";
// import {
//   MapContainer,Marker,Popup,
//   TileLayer,
//   CircleMarker,
//   useMap,
//   useMapEvents,
// } from "react-leaflet";
// import "leaflet/dist/leaflet.css";
// import { useDispatch, useSelector } from "react-redux";
// import axios from "axios";
// import { setaddress } from "@/redux/userslice";

// // function Recenter({ location }) {
// //   if (location[0] && location[1]) {
// //     const map = useMap()
// //     map.setView([location[0], location[1]], 16, { animate: true })
// //   }
// //   return null
// // }
// function Recenter({ location }) {
//   const map = useMap();

//   useEffect(() => {
//     if (
//       !location ||
//       location.length < 2 ||
//       !Number.isFinite(Number(location[0])) ||
//       !Number.isFinite(Number(location[1]))
//     ) {
//       return;
//     }

//     const lat = Number(location[0]);
//     const lng = Number(location[1]);

//     map.whenReady(() => {
//       map.setView([lat, lng], 16, {
//         animate: false,
//       });
//     });

//   }, [map, location?.[0], location?.[1]]);

//   return null;
// }
// export default function LocationMap({ onConfirm }) {
//   const { address } = useSelector(state => state.user.address)
//   const { position : location } = useSelector(state => state.user.address)
//   const dispatch = useDispatch()
//   const geoapi = "3184173fbeb640c9ae5835869ec2c563"
//   const [inputaddress, setinputaddress] = useState(address)

//   // Convert latitude and longitude into an address

//   // Search for a location
//   useEffect(() => {
//     // console.log("Position",position)
//     async function getdata() {
//       const getdata = await axios.get(`https://api.geoapify.com/v1/geocode/reverse?lat=${location[0]}&lon=${location[1]}
//                     &format=json&apiKey=${geoapi}`)
//       // console.log(getdata.data.results[0])
//       console.log("city : ", getdata.data.results[0].city, "country : ", getdata.data.results[0].country, getdata?.data?.results[0]?.address_line2)
//       // dispatch(setusercity(getdata.data.results[0].city))
//       // dispatch(setuseraddress(getdata.data.results[0].address_line1
//       // ))
//       // dispatch(setuserstate(getdata.data.results[0].state))
//       setinputaddress(getdata?.data?.results[0]?.address_line2 || getdata.data.results[0].address_1)
//       dispatch(setaddress({address:getdata?.data?.results[0]?.address_line2 || getdata.data.results[0].address_1,lat:location[0],lon:location[1]}))
//     }
//     console.log(address)
//     getdata()
    
//     // dispatch(setLocation({ lat: location.lat, lon: location.lon }))
//   }, [address])
//   console.log(address)
//   function ondragevent(e) {
//     console.log(e.target._latlng)
//     const { lat, lng } = e.target._latlng
//     dispatch(setaddress({ ...address ,lat, lon:lng }))
//   //   // dispatch(setAddress())
//   }
//   function repoint() {
//     navigator.geolocation.getCurrentPosition(async (position) => {
//       // console.log("Position",position)
//       const getdata = await axios.get(`https://api.geoapify.com/v1/geocode/reverse?lat=${position.coords.latitude}&lon=${position.coords.longitude}
//                 &format=json&apiKey=${geoapi}`)
//       // console.log(getdata.data.results[0])
//       console.log("city : ", getdata.data.results[0].city, "country : ", getdata.data.results[0].country)
//       dispatch(setaddress(({ lat: position.coords.latitude, lon: position.coords.longitude, address: getdata?.data?.results[0]?.address_line2 || getdata.data.results[0].address_1 })))
      
//       setinputaddress(getdata?.data?.results[0]?.address_line2 || getdata.data.results[0].address_1)
//     })
//   }
//   async function gotolocation() {
//     const responce = await axios.get(`https://api.geoapify.com/v1/geocode/search?text=${encodeURIComponent(inputaddress)}
//         &apiKey=${geoapi}`)
//     // dispatch(setLocation({ lat: responce.data.features[0].properties.lat, lon: responce.data.features[0].properties.lon }))
//     console.log(responce.data)
//   }
//   return (
//     <div className="w-full space-y-4">

//       {/* Search bar */}
//       <section className='w-full max-w-5xl p-4 flex flex-col items-center gap-4'>
//         <div className='w-full flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-2 border-gray-300 rounded-lg p-3'>
//           <div className='flex flex-1 min-w-0 items-center gap-2'>
//             <FaLocationDot size={20} />
//             <input type="text" onKeyDown={(e) => { if (e.key === "Enter") gotolocation() }}
//               className='outline-none w-full min-w-0 rounded-lg px-3 py-2 focus:ring-2 ring-blue-500 transition'
//               placeholder='Enter Your Address' value={inputaddress} onChange={(e) => setinputaddress(e.target.value)} />
//           </div>
//           <div className='flex flex-wrap items-center gap-2'>
//             <button className='bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600' onClick={gotolocation}><FaSearch /></button>
//             <button className='bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-600' onClick={repoint}><MdMyLocation /></button>
//           </div>
//         </div>
//         <div className='h-64 w-full flex items-center justify-center rounded-lg overflow-hidden'>
//           <MapContainer className='h-full w-full' center={[location?.[0], location?.[1]]} zoom={13} >
//             <TileLayer
//               attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
//               url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
//             />
//             <Recenter location={location} />
            
//             <Marker position={[location?.[0], location?.[1]]} draggable eventHandlers={{ dragend: ondragevent }}>
//               <Popup>
//                 Your Location
//               </Popup>
//             </Marker>

//           </MapContainer>
//         </div>
//       </section>
//     </div>
//   );
// }