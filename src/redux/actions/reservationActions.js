import { collection, addDoc, getDocs, doc, getDoc, updateDoc, deleteDoc, query, where } from 'firebase/firestore';
import { db } from '../../firebase/config';
import { updateRoomAvailability } from './roomActions';
import {
  FETCH_RESERVATIONS_REQUEST,
  FETCH_RESERVATIONS_SUCCESS,
  FETCH_RESERVATIONS_FAILURE,
  ADD_RESERVATION_REQUEST,
  ADD_RESERVATION_SUCCESS,
  ADD_RESERVATION_FAILURE,
  UPDATE_RESERVATION_REQUEST,
  UPDATE_RESERVATION_SUCCESS,
  UPDATE_RESERVATION_FAILURE,
  CANCEL_RESERVATION_REQUEST,
  CANCEL_RESERVATION_SUCCESS,
  CANCEL_RESERVATION_FAILURE
} from './types';

// Fetch all reservations for a user
export const fetchReservations = (userId) => async (dispatch) => {
  dispatch({ type: FETCH_RESERVATIONS_REQUEST });
  
  try {
    const reservationsQuery = query(
      collection(db, 'reservations'),
      where('userId', '==', userId)
    );
    const reservationsSnapshot = await getDocs(reservationsQuery);
    const reservationsList = [];
    
    for (const reservationDoc of reservationsSnapshot.docs) {
      const reservation = {
        id: reservationDoc.id,
        ...reservationDoc.data()
      };
      
      // Get room details for each reservation
      const roomDoc = await getDoc(doc(db, 'rooms', reservation.roomId));
      if (roomDoc.exists()) {
        reservation.room = {
          id: roomDoc.id,
          ...roomDoc.data()
        };
      }
      
      reservationsList.push(reservation);
    }
    
    dispatch({
      type: FETCH_RESERVATIONS_SUCCESS,
      payload: reservationsList
    });
  } catch (error) {
    dispatch({
      type: FETCH_RESERVATIONS_FAILURE,
      payload: error.message
    });
  }
};

// Add a new reservation
export const makeReservation = (reservationData) => async (dispatch) => {
  dispatch({ type: ADD_RESERVATION_REQUEST });
  
  try {
    // Add reservation to Firestore
    const reservationRef = await addDoc(collection(db, 'reservations'), {
      ...reservationData,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    });
    
    // Get the created reservation with ID
    const newReservation = {
      id: reservationRef.id,
      ...reservationData,
      status: 'confirmed',
      createdAt: new Date().toISOString()
    };
    
    // Update room availability
    dispatch(updateRoomAvailability(reservationData.roomId, false));
    
    // Get room details for the reservation
    const roomDoc = await getDoc(doc(db, 'rooms', reservationData.roomId));
    if (roomDoc.exists()) {
      newReservation.room = {
        id: roomDoc.id,
        ...roomDoc.data()
      };
    }
    
    dispatch({
      type: ADD_RESERVATION_SUCCESS,
      payload: newReservation
    });
    
    return newReservation;
  } catch (error) {
    dispatch({
      type: ADD_RESERVATION_FAILURE,
      payload: error.message
    });
    throw error;
  }
};

// Update an existing reservation
export const updateReservation = (reservationId, updateData) => async (dispatch) => {
  dispatch({ type: UPDATE_RESERVATION_REQUEST });
  
  try {
    const reservationRef = doc(db, 'reservations', reservationId);
    await updateDoc(reservationRef, updateData);
    
    dispatch({
      type: UPDATE_RESERVATION_SUCCESS,
      payload: { id: reservationId, ...updateData }
    });
    
    return { id: reservationId, ...updateData };
  } catch (error) {
    dispatch({
      type: UPDATE_RESERVATION_FAILURE,
      payload: error.message
    });
    throw error;
  }
};

// Cancel a reservation
export const cancelReservation = (reservationId, roomId) => async (dispatch) => {
  dispatch({ type: CANCEL_RESERVATION_REQUEST });
  
  try {
    // Update reservation status to cancelled
    const reservationRef = doc(db, 'reservations', reservationId);
    await updateDoc(reservationRef, { status: 'cancelled' });
    
    // Update room availability
    dispatch(updateRoomAvailability(roomId, true));
    
    dispatch({
      type: CANCEL_RESERVATION_SUCCESS,
      payload: reservationId
    });
    
    return reservationId;
  } catch (error) {
    dispatch({
      type: CANCEL_RESERVATION_FAILURE,
      payload: error.message
    });
    throw error;
  }
};