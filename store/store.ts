import AsyncStorage from "@react-native-async-storage/async-storage";
import { combineReducers, configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
import { apiEnvKey } from "../baseurl/baseURL";
import authReducer from "./authSice";
import dropdownReducer from "./dropdownSlice";
import quotationReducer from "./quotationSlice";

const rootReducer = combineReducers({
  auth: authReducer,
  quotation: quotationReducer,
  dropdowns: dropdownReducer,
});

const persistConfig = {
  key: `root_${apiEnvKey}`,
  storage: AsyncStorage,
  whitelist: ["auth", "quotation", "dropdowns"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
