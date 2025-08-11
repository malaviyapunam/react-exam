import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { auth } from '../../firebase/config';
import {
  LOGIN_REQUEST,
  LOGIN_SUCCESS,
  LOGIN_FAILURE,
  REGISTER_REQUEST,
  REGISTER_SUCCESS,
  REGISTER_FAILURE,
  LOGOUT,
  SET_USER,
  CLEAR_USER
} from './types';

// Register a new user
export const register = (email, password, displayName) => async (dispatch) => {
  dispatch({ type: REGISTER_REQUEST });
  
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Update user profile with display name
    await updateProfile(user, { displayName });
    
    dispatch({
      type: REGISTER_SUCCESS,
      payload: {
        uid: user.uid,
        email: user.email,
        displayName
      }
    });
    
    return user;
  } catch (error) {
    dispatch({
      type: REGISTER_FAILURE,
      payload: error.message
    });
    throw error;
  }
};

// Login an existing user
export const login = (email, password) => async (dispatch) => {
  dispatch({ type: LOGIN_REQUEST });
  
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    dispatch({
      type: LOGIN_SUCCESS,
      payload: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || user.email.split('@')[0]
      }
    });
    
    return user;
  } catch (error) {
    dispatch({
      type: LOGIN_FAILURE,
      payload: error.message
    });
    throw error;
  }
};

// Logout the current user
export const logout = () => async (dispatch) => {
  try {
    await signOut(auth);
    dispatch({ type: LOGOUT });
  } catch (error) {
    console.error('Logout error:', error);
  }
};

// Set user in Redux state (used by onAuthStateChanged)
export const setUser = (user) => ({
  type: SET_USER,
  payload: user
});

// Clear user from Redux state
export const clearUser = () => ({
  type: CLEAR_USER
});