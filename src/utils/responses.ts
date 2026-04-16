import { Response } from 'express';

const RESPONSES_MSGS = {
  success: (res: Response, message = 'Success', data: any) => {
    return res.status(200).json({ status: true, message, data });
  },
  error: (res: Response, error = 'Oops! Something went wrong', code = 500) => {
    return res.status(code).json({ status: false, message: error, data: null });
  },
  badRequest: (
    res: Response,
    message: string = 'Invalid parameters'
  ) => {
    return res.status(400).json({ status: false, message, data: null });
  },
  unauthorized: (res: Response, message = 'Unauthorized access') => {
    return res.status(401).json({ status: false, message, data: null });
  },
  forbidden: (res: Response, message = 'Access denied') => {
    return res.status(403).json({ status: false, message, data: null });
  },
  notFound: (res: Response, message = 'Resource not found') => {
    return res.status(404).json({ status: false, message, data: null });
  },
};

export default RESPONSES_MSGS;
