from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.shortcuts import get_object_or_404
from .models import User, DoctorProfile, PatientProfile, Visit
from .serializers import UserSerializer, DoctorProfileSerializer, PatientProfileSerializer, VisitSerializer

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data['role'] = self.user.role
        data['user_id'] = self.user.id
        data['username'] = self.user.username
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class DoctorViewSet(viewsets.ModelViewSet):
    queryset = DoctorProfile.objects.all()
    serializer_class = DoctorProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Admin sees all, others see none? Or patients see their doctor?
        # Requirement: "Patient profile... showing doctor information"
        user = self.request.user
        if user.role == User.Role.ADMIN:
            return DoctorProfile.objects.all()
        elif user.role == User.Role.PATIENT:
            # Patient sees their own doctor
            return DoctorProfile.objects.filter(patients__user=user)
        elif user.role == User.Role.DOCTOR:
            # Doctor sees themselves
            return DoctorProfile.objects.filter(user=user)
        return DoctorProfile.objects.none()

class PatientViewSet(viewsets.ModelViewSet):
    queryset = PatientProfile.objects.all()
    serializer_class = PatientProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == User.Role.ADMIN:
            return PatientProfile.objects.all()
        elif user.role == User.Role.DOCTOR:
            # Doctor sees their own patients
            return PatientProfile.objects.filter(doctor__user=user)
        elif user.role == User.Role.PATIENT:
            return PatientProfile.objects.filter(user=user)
        return PatientProfile.objects.none()

    def perform_create(self, serializer):
        # When doctor creates patient, assign doctor automatically
        if self.request.user.role == User.Role.DOCTOR:
            doctor = self.request.user.doctor_profile
            serializer.save(doctor_id=doctor.id)
        else:
            serializer.save()

class VisitViewSet(viewsets.ModelViewSet):
    queryset = Visit.objects.all()
    serializer_class = VisitSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == User.Role.DOCTOR:
            return Visit.objects.filter(doctor__user=user)
        elif user.role == User.Role.PATIENT:
            return Visit.objects.filter(patient__user=user)
        return Visit.objects.all() # Admin

    def perform_create(self, serializer):
        if self.request.user.role == User.Role.DOCTOR:
            serializer.save(doctor=self.request.user.doctor_profile)
