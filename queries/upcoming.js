/** @typedef {import('~/stores/upcoming').UpcomingEntry} UpcomingEntry */

/** @type {string} */
export const upcomingQuery = `*[_type == "upcoming"] | order(date asc) {
  _id,
  title,
  date,
  location,
  category,
  credits,
  info,
  link,
  isEmmaDancing,
  shows[] {
    _key,
    date,
    time,
    ticketLink
  }
}`;
