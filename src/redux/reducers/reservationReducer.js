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
} from '../actions/types';

const initialState = {
  reservations: [],
  loading: false,
  error: null
};

const reservationReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_RESERVATIONS_REQUEST:
    case ADD_RESERVATION_REQUEST:
    case UPDATE_RESERVATION_REQUEST:
    case CANCEL_RESERVATION_REQUEST:
      return {
        ...state,
        loading: true,
        error: null
      };
    
    case FETCH_RESERVATIONS_SUCCESS:
      return {
        ...state,
        loading: false,
        reservations: action.payload,
        error: null
      };
    
    case ADD_RESERVATION_SUCCESS:
      return {
        ...state,
        loading: false,
        reservations: [...state.reservations, action.payload],
        error: null
      };
    
    case UPDATE_RESERVATION_SUCCESS:
      return {
        ...state,
        loading: false,
        reservations: state.reservations.map(reservation =>
          reservation.id === action.payload.id
            ? { ...reservation, ...action.payload }
            : reservation
        ),
        error: null
      };
    
    case CANCEL_RESERVATION_SUCCESS:
      return {
        ...state,
        loading: false,
        reservations: state.reservations.map(reservation =>
          reservation.id === action.payload
            ? { ...reservation, status: 'cancelled' }
            : reservation
        ),
        error: null
      };
    
    case FETCH_RESERVATIONS_FAILURE:
    case ADD_RESERVATION_FAILURE:
    case UPDATE_RESERVATION_FAILURE:
    case CANCEL_RESERVATION_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload
      };
    
    default:
      return state;
  }
};

export default reservationReducer;