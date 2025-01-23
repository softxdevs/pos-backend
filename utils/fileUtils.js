const config = require('config');
const {
  S3Client,
  DeleteObjectCommand,
  HeadObjectCommand,
} = require('@aws-sdk/client-s3');
const {Upload} = require('@aws-sdk/lib-storage');
const logger = require('../middleware/loggerMiddleware');
const {FILE_NOT_FOUND} = require('../constants/file');

const accessKeyId = config.get('awsAccessKey');
const secretAccessKey = config.get('awsSecretAccessKey');
const Bucket = config.get('awsBucket');
const region = config.get('awsBucketRegion');

const client = new S3Client({
  region,
  credentials: {accessKeyId, secretAccessKey},
});

module.exports.uploadFile = async ({file, fileDir}) => {
  try {
    const fileName = file.originalname;
    const upload = new Upload({
      client,
      params: {
        Bucket,
        Key: `${fileDir}/${fileName}`,
        Body: file.buffer,
      },
    });

    const data = await upload.done();

    return {url: data.Location, key: fileName};
  } catch (err) {
    logger.error(err);
    throw err;
  }
};

module.exports.deleteFile = async ({name, fileDir}) => {
  try {
    const command = new DeleteObjectCommand({
      Bucket,
      Key: `${fileDir}/${name}`,
    });
    await client.send(command);

    return name;
  } catch (err) {
    throw err;
  }
};

module.exports.getFile = async ({key}) => {
  if (!key || typeof key !== 'string') {
    throw new Error('Invalid Key parameter');
  }
  try {
    const command = new HeadObjectCommand({
      Bucket,
      Key: key,
    });
    await client.send(command); // Check if the file exists
    const encoded = encodeURIComponent(key);
    const fileUrl = `https://${Bucket}.s3.${region}.amazonaws.com/${encoded}`;

    return {url: fileUrl, key};
  } catch (err) {
    if (err.name === 'NotFound' || err.$metadata?.httpStatusCode === 404) {
      return {url: null, key, error: FILE_NOT_FOUND};
    }
    throw err;
  }
};
