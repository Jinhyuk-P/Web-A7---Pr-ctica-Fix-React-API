import jwt from 'jsonwebtoken';

/**
 * Middleware that validates the JWT token sent in the Authorization header.
 * Expected header format:  Authorization: Bearer <token>
 * On success, attaches the decoded payload to req.decoded and calls next().
 */
export const validateJWT = (req, res, next) => {
    let token = req.headers.authorization

    if (!token) {
        return res.status(401).json({ msg: "Se necesita un token" })
    }

    if (token.startsWith("Bearer")) {
        token = token.split(" ")[1]
    }

    jwt.verify(token, process.env.JWT, (e, decoded) => {
        if (e) {
            return res.status(401).json({ msg: e.message })
        }
        req.decoded = decoded
        next()
    })
}
