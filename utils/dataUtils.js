const {DateTime} = require('luxon');
const {tryCatch} = require('./tryCatchUtils');

const getTargetDate = ({date, timezone}) => {
  if (date) {
    return DateTime.fromISO(date).setZone(timezone);
  }
  return DateTime.now().setZone(timezone);
};

// Get current ISO date-time in the specified timezone
module.exports.getCurrentISODate = ({timezone = 'local'} = {}) => {
  return tryCatch(() => DateTime.now().setZone(timezone).toISO());
};

// Get current date and time in the specified timezone
module.exports.getCurrentDateTime = ({timezone = 'local'} = {}) => {
  return tryCatch(() => DateTime.now().setZone(timezone));
};

// Get current date in the specified timezone with a custom or default format
module.exports.getCurrentDate = ({
  timezone = 'local',
  format = 'yyyy-MM-dd',
} = {}) => {
  return tryCatch(() => DateTime.now().setZone(timezone).toFormat(format));
};

// Get current time in the specified timezone with a custom or default format
module.exports.getCurrentTime = ({
  timezone = 'local',
  format = 'HH:mm:ss a',
} = {}) => {
  return tryCatch(() => DateTime.now().setZone(timezone).toFormat(format));
};

// Check if the given date string is valid in a specified timezone
module.exports.isValidISODate = ({date} = {}) => {
  return tryCatch(() => DateTime.fromISO(date).isValid);
};

// Format a given date string according to a specified format and timezone
module.exports.formatISODate = ({date, format = 'yyyy-MM-dd'} = {}) => {
  return tryCatch(() => DateTime.fromISO(date).toFormat(format));
};

// Get the start of the month for the current date in a specified timezone
module.exports.getStartOfMonth = ({date, timezone = 'local'} = {}) => {
  return tryCatch(() => {
    const targetDate = getTargetDate({date, timezone});
    return targetDate.startOf('month').toISODate();
  });
};

// Get the end of the month for the current date in a specified timezone
module.exports.getEndOfMonth = ({date, timezone = 'local'} = {}) => {
  return tryCatch(() => {
    const targetDate = getTargetDate({date, timezone});
    return targetDate.endOf('month').toISODate();
  });
};

// Get the week number of the year for a given date in a specified timezone
module.exports.getWeekNumber = ({date, timezone = 'local'} = {}) => {
  return tryCatch(() => {
    const targetDate = getTargetDate({date, timezone});
    return targetDate.weekNumber;
  });
};

// Calculate the difference between two dates in a specified timezone
module.exports.getDateDifference = ({
  dateOne,
  dateTwo,
  unit = 'days',
  timezone = 'local',
} = {}) => {
  return tryCatch(() => {
    const start = DateTime.fromISO(dateOne).setZone(timezone);
    const end = DateTime.fromISO(dateTwo).setZone(timezone);
    return end.diff(start, unit).toObject()[unit];
  });
};

// Check if a given date is a weekend (Saturday or Sunday) in a specified timezone
module.exports.isWeekend = ({date, timezone = 'local'} = {}) => {
  return tryCatch(() => {
    const targetDate = getTargetDate({date, timezone});
    return targetDate.weekday === 6 || targetDate.weekday === 7;
  });
};

// Get the current year in a specified timezone
module.exports.getCurrentYear = ({timezone = 'local'} = {}) => {
  return tryCatch(() => DateTime.now().setZone(timezone).year);
};

// Get the current month in a specified timezone
module.exports.getCurrentMonth = ({timezone = 'local'} = {}) => {
  return tryCatch(() => DateTime.now().setZone(timezone).month);
};

// Get the start of the day for a given date in ISO format.
module.exports.getStartOfDay = ({date, timezone = 'local'} = {}) => {
  return tryCatch(() =>
    DateTime.fromISO(date).setZone(timezone).startOf('day').toISO()
  );
};

// Get the end of the day for a given date in ISO format.
module.exports.getEndOfDay = ({date, timezone = 'local'} = {}) => {
  return tryCatch(() =>
    DateTime.fromISO(date).setZone(timezone).endOf('day').toISO()
  );
};

// Check if a given date is today.
module.exports.isToday = ({date, timezone = 'local'} = {}) => {
  return tryCatch(() => {
    const targetDate = getTargetDate({date, timezone});
    return targetDate.hasSame(DateTime.now().setZone(timezone), 'day');
  });
};

// Check if a given date is in future.
module.exports.isFutureDate = ({date, timezone = 'local'} = {}) => {
  return tryCatch(() => {
    const targetDate = getTargetDate({date, timezone});
    return targetDate > DateTime.now().setZone(timezone);
  });
};

// Check if a given date is in past.
module.exports.isPastDate = ({date, timezone = 'local'} = {}) => {
  return tryCatch(() => {
    const targetDate = getTargetDate({date, timezone});
    return targetDate < DateTime.now().setZone(timezone);
  });
};
