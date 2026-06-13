import { useDispatch, useSelector } from 'react-redux';

import type { AppDispatch, RootState } from '@/store';

/** Typed `useDispatch` that knows about thunks/actions. */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();

/** Typed `useSelector` bound to the app's RootState. */
export const useAppSelector = useSelector.withTypes<RootState>();
