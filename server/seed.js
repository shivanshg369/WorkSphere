const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Department = require('./models/Department');
const Employee = require('./models/Employee');

dotenv.config();

const seedDatabase = async () => {
  try {
    console.log('\n🌱 Starting database seed...\n');

    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Check if Super Admin already exists
    const existingAdmin = await User.findOne({ role: 'superadmin' });

    if (existingAdmin) {
      console.log('⚠️  Super Admin already exists. Skipping seed.\n');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log('   Password: (use your existing password)\n');
      await mongoose.disconnect();
      process.exit(0);
    }

    // Create default departments
    console.log('📁 Creating default departments...');

    const departments = await Department.insertMany([
      {
        name: 'Engineering',
        description: 'Software development and technical operations',
        createdBy: new mongoose.Types.ObjectId(),
      },
      {
        name: 'Human Resources',
        description: 'Employee management and organizational development',
        createdBy: new mongoose.Types.ObjectId(),
      },
      {
        name: 'Marketing',
        description: 'Brand management, advertising, and market research',
        createdBy: new mongoose.Types.ObjectId(),
      },
      {
        name: 'Finance',
        description: 'Financial planning, accounting, and budgeting',
        createdBy: new mongoose.Types.ObjectId(),
      },
      {
        name: 'Operations',
        description: 'Business operations and process management',
        createdBy: new mongoose.Types.ObjectId(),
      },
    ]);

    console.log(`   ✅ Created ${departments.length} departments\n`);

    // Create Super Admin user
    console.log('👤 Creating Super Admin...');

    const adminUser = await User.create({
      name: 'Super Admin',
      email: 'admin@worksphere.com',
      password: 'Admin@123',
      role: 'superadmin',
    });

    // Update departments createdBy to admin
    await Department.updateMany({}, { createdBy: adminUser._id });

    console.log('   ✅ Super Admin created\n');

    // Create HR user with employee profile
    console.log('👤 Creating HR Manager...');

    const hrUser = await User.create({
      name: 'Sarah Johnson',
      email: 'hr@worksphere.com',
      password: 'Hr@12345',
      role: 'hr',
    });

    const hrDepartment = departments.find((d) => d.name === 'Human Resources');

    const hrEmployee = await Employee.create({
      employeeCode: 'WS-0001',
      user: hrUser._id,
      department: hrDepartment._id,
      designation: 'HR Manager',
      phone: '+91 9876543210',
      gender: 'female',
      joiningDate: new Date('2024-01-15'),
      salary: 85000,
      status: 'active',
    });

    hrUser.employee = hrEmployee._id;
    await hrUser.save({ validateBeforeSave: false });

    console.log('   ✅ HR Manager created\n');

    // Create sample employee
    console.log('👤 Creating sample employee...');

    const empUser = await User.create({
      name: 'Rahul Sharma',
      email: 'employee@worksphere.com',
      password: 'Emp@12345',
      role: 'employee',
    });

    const engDepartment = departments.find((d) => d.name === 'Engineering');

    const employee = await Employee.create({
      employeeCode: 'WS-0002',
      user: empUser._id,
      department: engDepartment._id,
      designation: 'Software Engineer',
      phone: '+91 9876543211',
      gender: 'male',
      joiningDate: new Date('2024-06-01'),
      salary: 65000,
      status: 'active',
    });

    empUser.employee = employee._id;
    await empUser.save({ validateBeforeSave: false });

    console.log('   ✅ Sample employee created\n');

    // Summary
    console.log('═'.repeat(50));
    console.log('🎉 Database seeded successfully!\n');
    console.log('Default Login Credentials:');
    console.log('─'.repeat(50));
    console.log('Super Admin:');
    console.log('  Email:    admin@worksphere.com');
    console.log('  Password: Admin@123\n');
    console.log('HR Manager:');
    console.log('  Email:    hr@worksphere.com');
    console.log('  Password: Hr@12345\n');
    console.log('Employee:');
    console.log('  Email:    employee@worksphere.com');
    console.log('  Password: Emp@12345');
    console.log('═'.repeat(50));

    await mongoose.disconnect();
    console.log('\n✅ Disconnected from MongoDB\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  }
};

seedDatabase();
