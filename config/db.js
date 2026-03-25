const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log('');
    console.log('✅ MongoDB Connected!');
    console.log(`   Host: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}`);
    console.log('   ✨ This is the SAME database as bhojan-app');
    console.log('');
  } catch (error) {
    console.error('❌ MongoDB Connection FAILED:', error.message);
    console.error('   → Check MONGO_URI in server/.env');
    console.error('   → Atlas: whitelist your IP in Network Access');
    process.exit(1);
  }
};

mongoose.connection.on('disconnected', () => console.warn('⚠️  MongoDB disconnected'));
mongoose.connection.on('reconnected',  () => console.log('✅ MongoDB reconnected'));

module.exports = connectDB;
