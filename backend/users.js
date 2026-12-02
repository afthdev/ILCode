/**
 * Hardcoded accounts — two users, no database.
 *
 * Passwords are stored as scrypt hashes, never plain text. To change a password:
 *
 *   cd backend
 *   npm run hash -- "new-password"
 *
 * then copy the printed salt and hash into the matching user below.
 *
 * Demo credentials:
 *   barr / 123456
 *   bea  / 123456
 */
export const users = {
  barr: {
    salt: "b12ca52369fed3f3df1f188f82d07237",
    hash: "d76fe2ff05ef1dfe57d7bd5c324f64cc17f4a93eb386294dc779e5096b11d50f9113a1b3326648ea40e39f4d41fd817a84e0464b3b0009cc66160a21b84f6bda",
  },
  bea: {
    salt: "04c2b23c4c5f6acc12faa5eb4c34edb7",
    hash: "dd401ece548d6479632996267e7ecd644a8b07cf206d79f8f5688d56623b18f0bc2725687833ad2b4768ea7e6d28910c8b0429246e33acafae5c690c9a080c87",
  },
};
