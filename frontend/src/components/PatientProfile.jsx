import React, { useState, useEffect } from 'react';
import Layout from './Layout';
import api from '../api';
import toast from 'react-hot-toast';
import { FiUser } from 'react-icons/fi';

const PatientProfile = () => {
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            // GET /patients/ should return self for PATIENT? 
            // My PatientViewSet logic: "user.role == PATIENT: return PatientProfile.objects.filter(user=user)"
            const res = await api.get('patients/');
            if (res.data.length > 0) {
                setProfile(res.data[0]);
            }
        } catch (error) {
            toast.error('Failed to load profile');
        }
    };

    // Also reusing for Doctor to view self profile?
    // DoctorProfile logic same.
    // I can make this generic but requirements said "Profile page... uneditable".

    if (!profile) return <Layout role="PATIENT"><div>Loading...</div></Layout>;

    return (
        <Layout role="PATIENT">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">My Profile</h1>
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-2xl">
                <div className="flex items-center space-x-4 mb-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 text-2xl">
                        <FiUser />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">{profile.user.username}</h2>
                        <p className="text-gray-500">Patient</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Date of Birth</label>
                        <p className="text-lg font-medium text-gray-800">{profile.date_of_birth}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Phone Number</label>
                        <p className="text-lg font-medium text-gray-800">{profile.phone_number}</p>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Address</label>
                        <p className="text-lg font-medium text-gray-800">{profile.address}</p>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default PatientProfile;
