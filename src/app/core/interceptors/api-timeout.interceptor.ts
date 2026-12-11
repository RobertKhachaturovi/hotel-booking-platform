import { HttpInterceptorFn } from '@angular/common/http';
import { timeout } from 'rxjs';
import { API_REQUEST_TIMEOUT_MS } from '../constants/api.constants';

export const apiTimeoutInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(timeout(API_REQUEST_TIMEOUT_MS));
