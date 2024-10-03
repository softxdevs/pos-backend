module.exports.tryCatch = ({fn}) => {
  try {
    fn();
    return {success: true};
  } catch (error) {
    return {success: false, error};
  }
};

module.exports.asyncTryCatch = async ({fn}) => {
  try {
    await fn();
    return {success: true};
  } catch (error) {
    return {success: false, error};
  }
};
