const COOKIE_NAME = "stayfinder_favourites";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

exports.getIds = (req) => {
  const cookieHeader = req.headers.cookie || "";
  const entry = cookieHeader
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${COOKIE_NAME}=`));

  if (!entry) {
    return [];
  }

  const value = entry.slice(COOKIE_NAME.length + 1);
  return value
    .split(",")
    .filter((id) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id));
};

exports.setIds = (res, ids) => {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${ids.join(",")}; Path=/; Max-Age=${COOKIE_MAX_AGE}; HttpOnly; SameSite=Lax`,
  );
};
