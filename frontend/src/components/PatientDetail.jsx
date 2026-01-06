import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from './Layout';
import api from '../api';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiPlus, FiClock } from 'react-icons/fi';

const PatientDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [patient, setPatient] = useState(null);
    const [visits, setVisits] = useState([]);
    const [showVisitModal, setShowVisitModal] = useState(false);

    // Visit Form
    const [diagnosis, setDiagnosis] = useState('');
    const [prescription, setPrescription] = useState('');

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            // Need endpoint to get single patient or filter
            // Assuming /patients/id/ works if ViewSet logic IsAuthenticated
            const patRes = await api.get(`patients/${id}/`);
            setPatient(patRes.data);

            const visitRes = await api.get('visits/');
            // Filter visits for this patient
            // Ideally backend filters, but VisitViewSet returns all for doctor? 
            // VisitViewSet.get_queryset: "return Visit.objects.filter(doctor__user=user)"
            // So we need to filter client side for specific patient or add query param
            const doctorVisits = visitRes.data;
            setVisits(doctorVisits.filter(v => v.patient === parseInt(id)));
        } catch (error) {
            toast.error('Failed to load details');
        }
    };

    const handleAddVisit = async (e) => {
        e.preventDefault();
        try {
            await api.post('visits/', {
                patient: id,
                diagnosis,
                prescription
            });
            toast.success('Visit/Prescription Added');
            setShowVisitModal(false);
            setDiagnosis(''); setPrescription('');
            fetchData();
        } catch (error) {
            toast.error('Failed to add visit');
        }
    };

    if (!patient) return <Layout role="DOCTOR"><div>Loading...</div></Layout>;

    return (
        <Layout role="DOCTOR">
            <button onClick={() => navigate('/doctor')} className="flex items-center text-gray-500 hover:text-indigo-600 mb-6 transition-colors">
                <FiArrowLeft className="mr-2" /> Back to Dashboard
            </button>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-8">
                <div className="flex flex-col md:flex-row justify-between md:items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 mb-2">{patient.user.username}</h1>
                        <div className="flex space-x-6 text-sm text-gray-500">
                            <p>DOB: <span className="font-medium text-gray-800">{patient.date_of_birth}</span></p>
                            <p>Phone: <span className="font-medium text-gray-800">{patient.phone_number}</span></p>
                            <p className="max-w-xs truncate">Address: <span className="font-medium text-gray-800">{patient.address}</span></p>
                        </div>
                        {/* Disclaimer: Password display as per requirement */}
                        <div className="mt-4 p-3 bg-yellow-50 rounded-lg inline-block text-xs text-yellow-800">
                            <strong>Logins:</strong> User: {patient.user.username} | Pass: (Hidden for Security)
                        </div>
                    </div>
                    <button
                        onClick={() => setShowVisitModal(true)}
                        className="mt-4 md:mt-0 flex items-center px-6 py-3 bg-indigo-600 text-white rounded-xl shadow-lg hover:bg-indigo-700 transform hover:-translate-y-1 transition-all"
                    >
                        <FiPlus className="mr-2" /> Add Prescription
                    </button>
                </div>
            </div>

            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center"><FiClock className="mr-2" /> Visit History</h2>
            <div className="space-y-4">
                {visits.length === 0 ? (
                    <p className="text-gray-500 italic">No visits recorded yet.</p>
                ) : (
                    visits.map((visit) => (
                        <div key={visit.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-all">
                            <div className="flex justify-between items-start mb-4">
                                <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">{new Date(visit.visit_date).toLocaleDateString()}</span>
                                <span className="text-sm text-gray-400">{new Date(visit.visit_date).toLocaleTimeString()}</span>
                            </div>
                            <div className="mb-4">
                                <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-1">Diagnosis</h4>
                                <p className="text-gray-800">{visit.diagnosis}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wide mb-1">Prescription</h4>
                                <div className="bg-gray-50 p-4 rounded-lg font-mono text-sm text-gray-800 border border-gray-200">
                                    {visit.prescription}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Add Visit Modal */}
            {showVisitModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-2xl w-full max-w-lg">
                        <h2 className="text-2xl font-bold mb-6">Add Prescription / Visit Details</h2>
                        <form onSubmit={handleAddVisit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Diagnosis</label>
                                <textarea className="w-full p-3 border rounded-lg h-24" value={diagnosis} onChange={e => setDiagnosis(e.target.value)} required placeholder="Enter diagnosis details..."></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Prescription</label>
                                <textarea className="w-full p-3 border rounded-lg h-32 font-mono" value={prescription} onChange={e => setPrescription(e.target.value)} required placeholder="Rx..."></textarea>
                            </div>
                            <div className="flex space-x-3 mt-6">
                                <button type="button" onClick={() => setShowVisitModal(false)} className="flex-1 py-3 text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">Cancel</button>
                                <button type="submit" className="flex-1 py-3 text-white bg-indigo-600 rounded-lg hover:bg-indigo-700">Save Record</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default PatientDetail;
