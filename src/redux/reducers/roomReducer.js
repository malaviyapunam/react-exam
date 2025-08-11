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
} from '../actions/types';

const initialState = {
  rooms: [],
  allRooms: [], // Used for filtering/sorting operations
  selectedRoom: null,
  loading: false,
  error: null
};

const roomReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_ROOMS_REQUEST:
      return {
        ...state,
        loading: true,
        error: null
      };
    
    case FETCH_ROOMS_SUCCESS:
      return {
        ...state,
        loading: false,
        rooms: action.payload,
        allRooms: action.payload, // Store a copy for filtering/sorting
        error: null
      };
    
    case FETCH_ROOMS_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload
      };
    
    case FETCH_ROOM_DETAILS_REQUEST:
      return {
        ...state,
        loading: true,
        error: null
      };
    
    case FETCH_ROOM_DETAILS_SUCCESS:
      return {
        ...state,
        loading: false,
        selectedRoom: action.payload,
        error: null
      };
    
    case FETCH_ROOM_DETAILS_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload
      };
    
    case UPDATE_ROOM_AVAILABILITY:
      return {
        ...state,
        rooms: state.rooms.map(room =>
          room.id === action.payload.roomId
            ? { ...room, isAvailable: action.payload.isAvailable }
            : room
        ),
        allRooms: state.allRooms.map(room =>
          room.id === action.payload.roomId
            ? { ...room, isAvailable: action.payload.isAvailable }
            : room
        ),
        selectedRoom: state.selectedRoom && state.selectedRoom.id === action.payload.roomId
          ? { ...state.selectedRoom, isAvailable: action.payload.isAvailable }
          : state.selectedRoom
      };
    
    case ADD_ROOM_REQUEST:
      return {
        ...state,
        loading: true,
        error: null
      };
    
    case ADD_ROOM_SUCCESS:
      return {
        ...state,
        loading: false,
        rooms: [...state.rooms, action.payload],
        allRooms: [...state.allRooms, action.payload],
        error: null
      };
    
    case ADD_ROOM_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload
      };
    
    default:
      return state;
  }
};

export default roomReducer;