import { combineReducers } from '@reduxjs/toolkit';
import {
	usersReducer
} from './Slices';

export const rootReducer = combineReducers({
	user: usersReducer
});
