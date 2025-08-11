import { collection, getDocs, doc, getDoc, updateDoc, addDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';
import {
  FETCH_ROOMS_REQUEST,
  FETCH_ROOMS_SUCCESS,
  FETCH_ROOMS_FAILURE,
  FETCH_ROOM_DETAILS_REQUEST,
  FETCH_ROOM_DETAILS_SUCCESS,
  FETCH_ROOM_DETAILS_FAILURE,
  UPDATE_ROOM_AVAILABILITY,
  ADD_ROOM_REQUEST,
  ADD_ROOM_SUCCESS,
  ADD_ROOM_FAILURE
} from './types';

// Fetch all rooms
export const fetchRooms = () => async (dispatch) => {
  dispatch({ type: FETCH_ROOMS_REQUEST });
  
  try {
    const roomsCollection = collection(db, 'rooms');
    const roomsSnapshot = await getDocs(roomsCollection);
    const roomsList = roomsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    dispatch({
      type: FETCH_ROOMS_SUCCESS,
      payload: roomsList
    });
  } catch (error) {
    dispatch({
      type: FETCH_ROOMS_FAILURE,
      payload: error.message
    });
  }
};

// Fetch room details by ID
export const fetchRoomDetails = (roomId) => async (dispatch) => {
  dispatch({ type: FETCH_ROOM_DETAILS_REQUEST });
  
  try {
    const roomDoc = doc(db, 'rooms', roomId);
    const roomSnapshot = await getDoc(roomDoc);
    
    if (roomSnapshot.exists()) {
      dispatch({
        type: FETCH_ROOM_DETAILS_SUCCESS,
        payload: {
          id: roomSnapshot.id,
          ...roomSnapshot.data()
        }
      });
    } else {
      throw new Error('Room not found');
    }
  } catch (error) {
    dispatch({
      type: FETCH_ROOM_DETAILS_FAILURE,
      payload: error.message
    });
  }
};

// Update room availability
export const updateRoomAvailability = (roomId, isAvailable) => async (dispatch) => {
  try {
    const roomRef = doc(db, 'rooms', roomId);
    await updateDoc(roomRef, { isAvailable });
    
    dispatch({
      type: UPDATE_ROOM_AVAILABILITY,
      payload: { roomId, isAvailable }
    });
  } catch (error) {
    console.error('Error updating room availability:', error);
  }
};

// Filter rooms by type
export const filterRoomsByType = (roomType) => (dispatch, getState) => {
  const { rooms } = getState();
  const filteredRooms = roomType === 'all' 
    ? rooms.allRooms 
    : rooms.allRooms.filter(room => room.type === roomType);
  
  dispatch({
    type: FETCH_ROOMS_SUCCESS,
    payload: filteredRooms
  });
};

// Filter rooms by availability
export const filterRoomsByAvailability = (isAvailable) => (dispatch, getState) => {
  const { rooms } = getState();
  const filteredRooms = isAvailable === 'all' 
    ? rooms.allRooms 
    : rooms.allRooms.filter(room => room.isAvailable === (isAvailable === 'available'));
  
  dispatch({
    type: FETCH_ROOMS_SUCCESS,
    payload: filteredRooms
  });
};

// Sort rooms by price
export const sortRoomsByPrice = (order) => (dispatch, getState) => {
  const { rooms } = getState();
  const sortedRooms = [...rooms.rooms].sort((a, b) => {
    return order === 'asc' ? a.price - b.price : b.price - a.price;
  });
  
  dispatch({
    type: FETCH_ROOMS_SUCCESS,
    payload: sortedRooms
  });
};

// Add a new room
export const addRoom = (roomData) => async (dispatch) => {
  dispatch({ type: ADD_ROOM_REQUEST });
  
  try {
    const roomsCollection = collection(db, 'rooms');
    const docRef = await addDoc(roomsCollection, roomData);
    
    dispatch({
      type: ADD_ROOM_SUCCESS,
      payload: {
        id: docRef.id,
        ...roomData
      }
    });
    
    return docRef.id;
  } catch (error) {
    dispatch({
      type: ADD_ROOM_FAILURE,
      payload: error.message
    });
    throw error;
  }
};