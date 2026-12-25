export const getApiErrorMessage = (error, fallback) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (!error.response) {
    return "OralVis server is unreachable. Start the backend and make sure MongoDB is configured.";
  }
  return fallback;
};
