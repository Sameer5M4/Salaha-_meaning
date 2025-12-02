export default (
  message: string,
  success: boolean,
  statusCode: number = 200,
  type: 0 | 1 | 2 | 3,
  data: any
) => {
  return {
    statusCode,
    success,
    message,
    type,
    data,
  };
};
