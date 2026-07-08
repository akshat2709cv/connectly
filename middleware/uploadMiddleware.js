const path = require('path');
const multer = require('multer');

const makeStorage = (folder) =>
  multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '..', 'public', 'uploads', folder)),
    filename: (req, file, cb) => {
      const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`;
      cb(null, safeName);
    }
  });

const imageFilter = (req, file, cb) => {
  if (!file.mimetype.startsWith('image/')) {
    return cb(new Error('Only image uploads are allowed.'));
  }
  cb(null, true);
};

const limits = { fileSize: 3 * 1024 * 1024 };

const uploadProfile = multer({ storage: makeStorage('profiles'), fileFilter: imageFilter, limits });
const uploadCover = multer({ storage: makeStorage('covers'), fileFilter: imageFilter, limits });
const uploadPost = multer({ storage: makeStorage('posts'), fileFilter: imageFilter, limits });

const profileFields = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const folder = file.fieldname === 'coverImage' ? 'covers' : 'profiles';
      cb(null, path.join(__dirname, '..', 'public', 'uploads', folder));
    },
    filename: (req, file, cb) => {
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname).toLowerCase()}`);
    }
  }),
  fileFilter: imageFilter,
  limits
}).fields([
  { name: 'profileImage', maxCount: 1 },
  { name: 'coverImage', maxCount: 1 }
]);

module.exports = { uploadProfile, uploadCover, uploadPost, profileFields };
