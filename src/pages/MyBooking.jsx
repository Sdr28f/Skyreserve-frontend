import { useState, useEffect } from "react"
import axios from "axios"
import {  Link } from "react-router"

function MyBooking({ user }) {

  const [bookings, setBookings] = useState([]);
  const [isEditing, setIsEditing] = useState(null);
  const [formData, setFormData] = useState({
    passengerName:'',
    cabinClass:'',
    mealPreference:''
  })

  async function getAllBookings(){
    try{
      const token = localStorage.getItem('token')
      const allBookings = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/bookings`, {headers:{Authorization:`Bearer ${token}`}});
          
      const myData = allBookings.data.filter((b)=> b.bookedBy?._id === user?._id);
      setBookings(myData);
    }
    catch(err){
      console.log(err)
    }
  }
 
  async function deleteBooking(id) {
    try{
       const token = localStorage.getItem('token')
       await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/bookings/${id}`, {headers:{Authorization:`Bearer ${token}`}});
       getAllBookings();
    
    }
    catch(err){
      console.log(err)
    }
  }

  function updateBooking(booking){
    setIsEditing(booking._id)
    setFormData({
      passengerName: booking.passengerName,
      cabinClass: booking.cabinClass,
      mealPreference: booking.mealPreference
    })
  }
  function handleChange(event) {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleUpdateSubmit(event, id) {
    event.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${import.meta.env.VITE_BACKEND_URL}/bookings/${id}`, formData, { headers: { Authorization: `Bearer ${token}` }});
      setIsEditing(null);
      getAllBookings();
    } catch (err) {
      console.log(err);
    }
  }

  useEffect(()=>{
    getAllBookings();
  },[])


  return (
    <div style={styles.page}>
        <h1 style={styles.title}>My Bookings</h1>

        <div style={styles.grid}>
        {bookings.map((onebooking)=>{
          return <div key={onebooking._id} style={styles.card}>

            {isEditing === onebooking._id ? (
              <form onSubmit={(event)=> handleUpdateSubmit(event, onebooking._id)} style={styles.form}>
                <div style={styles.formGroup}>
                <label htmlFor="passengerName" style={styles.label}>Passenger Name:</label>
                <input type="text" name="passengerName" value={formData.passengerName} onChange={handleChange} style={styles.input} />
                </div>

                <div style={styles.formGroup}>
                <label htmlFor="cabinClass" style={styles.label}>Cabin Class:</label>
                <select name="cabinClass" id="cabinClass" value={formData.cabinClass} onChange={handleChange} style={styles.select}>
                  <option value="EconomyClass">Economy</option>
                  <option value="BusinessClass">Business</option>
                  <option value="FirstClass">First Class</option>
                </select>
                </div>

                <div style={styles.formGroup}>
                <label htmlFor="mealPreference" style={styles.label}>Meal Preference:</label>
                <select name="mealPreference" value={formData.mealPreference} onChange={handleChange} style={styles.select}>
                  <option value="ChickenMeal">Chicken</option>
                  <option value="BeefMeal">Beef</option>
                  <option value="VegetarianMeal">Vegetarian</option>
                </select>
                </div>
                
                <div style={styles.btnGroup}>
                <button type="submit" style={styles.saveBtn}>Save Changes</button>
                <button type="button" onClick={()=> setIsEditing(null)} style={styles.cancelBtn}>Cancel</button>
                </div>
              </form>
            ) : ( 
            <>
            <div style={styles.cardHeader}>
              <span style={styles.airline}>{onebooking.flight?.airLine || "Airline"}</span>
              <span style={styles.classBadge}>{onebooking.cabinClass}</span>
            </div>

            <div style={styles.infoBlock}>
            <p style={styles.text}>👤 Passenger: <b style={styles.boldText}>{onebooking.passengerName}</b></p>
            <p style={styles.text}>🍲 Meal: <b style={styles.boldText}>{onebooking.mealPreference}</b></p>
            </div>

            {user?._id === (onebooking.bookedBy?._id || onebooking.bookedBy) ?  (
            <div style={styles.btnGroup}>
              <button onClick={()=> updateBooking(onebooking)} style={styles.editBtn}>Edit</button>
              <button onClick={()=> deleteBooking(onebooking._id)} style={styles.deleteBtn}>Delete</button>
            </div>):<></>}
             </>
            )}
            

          </div>
        })}
        </div>
        {bookings.length === 0 && <h2 style={styles.noBookings}>No Bookings Available</h2>}
    </div>
  )
}

const styles = {
  page: {
    padding: '30px',
    backgroundColor: '#f0f4f8',
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif'
  },
  title: {
    textAlign: 'center',
    fontSize: '2rem',
    marginBottom: '30px',
    color: '#1a1a2e'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '20px',
    maxWidth: '1200px',
    margin: '0 auto'
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    transition: 'transform 0.2s',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  airline: {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    color: '#1a1a2e'
  },
  classBadge: {
    backgroundColor: '#3b82f6',
    color: 'white',
    padding: '4px 12px',
    borderRadius: '20px',
    fontWeight: 'bold',
    fontSize: '0.85rem'
  },
  infoBlock: {
    backgroundColor: '#f8fafc',
    borderRadius: '10px',
    padding: '15px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  text: {
    margin: 0,
    fontSize: '0.95rem',
    color: '#64748b'
  },
  boldText: {
    color: '#1a1a2e'
  },
  btnGroup: {
    display: 'flex',
    gap: '10px',
    marginTop: 'auto'
  },
  editBtn: {
    flex: 1,
    backgroundColor: '#1d4ed8',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    padding: '12px',
    fontSize: '0.95rem',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  deleteBtn: {
    flex: 1,
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    padding: '12px',
    fontSize: '0.95rem',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  saveBtn: {
    flex: 1,
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    padding: '12px',
    fontSize: '0.95rem',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#64748b',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    padding: '12px',
    fontSize: '0.95rem',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  label: {
    fontSize: '0.8rem',
    color: '#94a3b8',
    fontWeight: 'bold',
    textTransform: 'uppercase'
  },
  input: {
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.95rem'
  },
  select: {
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.95rem',
    backgroundColor: '#fff'
  },
  noBookings: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: '50px'
  }
}

export default MyBooking