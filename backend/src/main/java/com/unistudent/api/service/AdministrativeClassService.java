package com.unistudent.api.service;

import com.unistudent.api.dto.AdministrativeClassRequest;
import com.unistudent.api.dto.AdministrativeClassResponse;
import com.unistudent.api.dto.AdministrativeClassStudentsResponse;
import com.unistudent.api.dto.StudentResponse;
import com.unistudent.api.entity.AdministrativeClass;
import com.unistudent.api.entity.Department;
import com.unistudent.api.entity.Lecturer;
import com.unistudent.api.entity.Student;
import com.unistudent.api.entity.UserStatus;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.AdministrativeClassRepository;
import com.unistudent.api.repository.DepartmentRepository;
import com.unistudent.api.repository.LecturerRepository;
import com.unistudent.api.repository.StudentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;

@Service
public class AdministrativeClassService {

    private final AdministrativeClassRepository classRepository;
    private final DepartmentRepository departmentRepository;
    private final LecturerRepository lecturerRepository;
    private final StudentRepository studentRepository;

    public AdministrativeClassService(
            AdministrativeClassRepository classRepository,
            DepartmentRepository departmentRepository,
            LecturerRepository lecturerRepository,
            StudentRepository studentRepository) {
        this.classRepository = classRepository;
        this.departmentRepository = departmentRepository;
        this.lecturerRepository = lecturerRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public List<AdministrativeClassResponse> getClasses(Long departmentId) {
        List<AdministrativeClass> list = departmentId != null
                ? classRepository.findByDepartmentIdOrderByIdAsc(departmentId)
                : classRepository.findAllByOrderByIdAsc();
        return list.stream().map(this::toResponse).toList();
    }

    @Transactional
    public AdministrativeClassResponse createClass(AdministrativeClassRequest req) {
        String code = req.getCode().trim().toUpperCase();
        if (classRepository.existsByCodeIgnoreCase(code)) {
            throw new AuthException(HttpStatus.CONFLICT, "CLASS_CODE_EXISTS", "Mã lớp hành chính đã tồn tại");
        }

        Department dept = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));

        Lecturer advisor = validateAdvisor(req.getAdvisorLecturerId(), dept.getId());

        AdministrativeClass ac = new AdministrativeClass();
        ac.setCode(code);
        ac.setName(req.getName().trim());
        ac.setAcademicYear(req.getAcademicYear() != null ? req.getAcademicYear().trim() : null);
        ac.setDepartment(dept);
        ac.setAdvisorLecturer(advisor);
        ac.setCreatedAt(Instant.now());

        ac = classRepository.saveAndFlush(ac);
        return toResponse(ac);
    }

    @Transactional
    public AdministrativeClassResponse updateClass(Long id, AdministrativeClassRequest req) {
        AdministrativeClass ac = classRepository.findWithDetailsById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CLASS_NOT_FOUND", "Không tìm thấy lớp hành chính"));

        String code = req.getCode().trim().toUpperCase();
        if (classRepository.existsByCodeIgnoreCaseAndIdNot(code, id)) {
            throw new AuthException(HttpStatus.CONFLICT, "CLASS_CODE_EXISTS", "Mã lớp hành chính đã tồn tại");
        }

        Department dept = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));

        Lecturer advisor = validateAdvisor(req.getAdvisorLecturerId(), dept.getId());

        ac.setCode(code);
        ac.setName(req.getName().trim());
        ac.setAcademicYear(req.getAcademicYear() != null ? req.getAcademicYear().trim() : null);
        ac.setDepartment(dept);
        ac.setAdvisorLecturer(advisor);

        ac = classRepository.saveAndFlush(ac);
        return toResponse(ac);
    }

    @Transactional
    public void deleteClass(Long id) {
        AdministrativeClass ac = classRepository.findById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CLASS_NOT_FOUND", "Không tìm thấy lớp hành chính"));

        long count = studentRepository.countByAdministrativeClassId(id);
        if (count > 0) {
            throw new AuthException(
                    HttpStatus.CONFLICT,
                    "CLASS_HAS_STUDENTS",
                    "Không thể xóa lớp hành chính đang có " + count + " sinh viên. Vui lòng gỡ sinh viên khỏi lớp trước."
            );
        }
        classRepository.delete(ac);
    }

    @Transactional(readOnly = true)
    public AdministrativeClassStudentsResponse getClassStudents(Long classId) {
        AdministrativeClass ac = classRepository.findWithDetailsById(classId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CLASS_NOT_FOUND", "Không tìm thấy lớp hành chính"));

        List<StudentResponse> assigned = studentRepository.findByAdministrativeClassIdOrderByIdAsc(classId)
                .stream()
                .map(StudentService::toResponse)
                .toList();

        Long deptId = ac.getDepartment().getId();
        List<StudentResponse> available = studentRepository.findByDepartmentIdOrderByIdAsc(deptId)
                .stream()
                .filter(s -> s.getUser() != null && s.getUser().getStatus() == UserStatus.active)
                .filter(s -> s.getAdministrativeClass() == null || !classId.equals(s.getAdministrativeClass().getId()))
                .sorted(Comparator.comparing((Student s) -> s.getAdministrativeClass() != null))
                .map(StudentService::toResponse)
                .toList();

        AdministrativeClassStudentsResponse res = new AdministrativeClassStudentsResponse();
        res.setClassInfo(toResponse(ac));
        res.setAssignedStudents(assigned);
        res.setAvailableStudents(available);
        return res;
    }

    @Transactional
    public AdministrativeClassStudentsResponse assignStudents(Long classId, List<Long> studentIds) {
        AdministrativeClass ac = classRepository.findWithDetailsById(classId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CLASS_NOT_FOUND", "Không tìm thấy lớp hành chính"));

        Long deptId = ac.getDepartment().getId();
        for (Long studentId : studentIds) {
            Student student = studentRepository.findWithDetailsById(studentId)
                    .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "STUDENT_NOT_FOUND", "Không tìm thấy sinh viên ID: " + studentId));

            if (student.getUser() == null || student.getUser().getStatus() != UserStatus.active) {
                throw new AuthException(HttpStatus.BAD_REQUEST, "STUDENT_NOT_ACTIVE", "Chỉ có thể xếp sinh viên đang hoạt động vào lớp");
            }
            if (student.getDepartment() != null && !deptId.equals(student.getDepartment().getId())) {
                throw new AuthException(HttpStatus.BAD_REQUEST, "STUDENT_WRONG_DEPT", "Sinh viên " + student.getUser().getFullName() + " không thuộc cùng Khoa với lớp hành chính");
            }
            if (student.getDepartment() == null) {
                student.setDepartment(ac.getDepartment());
            }
            student.setAdministrativeClass(ac);
            studentRepository.save(student);
        }
        studentRepository.flush();
        return getClassStudents(classId);
    }

    @Transactional
    public AdministrativeClassStudentsResponse removeStudent(Long classId, Long studentId) {
        classRepository.findById(classId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "CLASS_NOT_FOUND", "Không tìm thấy lớp hành chính"));

        Student student = studentRepository.findWithDetailsById(studentId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "STUDENT_NOT_FOUND", "Không tìm thấy sinh viên"));

        if (student.getAdministrativeClass() != null && classId.equals(student.getAdministrativeClass().getId())) {
            student.setAdministrativeClass(null);
            studentRepository.saveAndFlush(student);
        }
        return getClassStudents(classId);
    }

    private Lecturer validateAdvisor(Long advisorLecturerId, Long departmentId) {
        if (advisorLecturerId == null) return null;

        Lecturer advisor = lecturerRepository.findWithDetailsById(advisorLecturerId)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "ADVISOR_NOT_FOUND", "Không tìm thấy giảng viên cố vấn"));

        if (advisor.getUser() == null || advisor.getUser().getStatus() != UserStatus.active) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "ADVISOR_NOT_ACTIVE", "Cố vấn học tập phải là giảng viên đang hoạt động");
        }
        if (advisor.getDepartment() == null || !departmentId.equals(advisor.getDepartment().getId())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "ADVISOR_WRONG_DEPT", "Cố vấn học tập phải thuộc cùng Khoa / Viện với lớp hành chính");
        }
        return advisor;
    }

    private AdministrativeClassResponse toResponse(AdministrativeClass ac) {
        AdministrativeClassResponse res = new AdministrativeClassResponse();
        res.setId(ac.getId());
        res.setCode(ac.getCode());
        res.setName(ac.getName());
        res.setAcademicYear(ac.getAcademicYear());
        if (ac.getDepartment() != null) {
            res.setDepartmentId(ac.getDepartment().getId());
            res.setDepartmentName(ac.getDepartment().getName());
        }
        if (ac.getAdvisorLecturer() != null) {
            res.setAdvisorLecturerId(ac.getAdvisorLecturer().getId());
            if (ac.getAdvisorLecturer().getUser() != null) {
                res.setAdvisorLecturerName(ac.getAdvisorLecturer().getUser().getFullName());
            }
        }
        res.setStudentCount(studentRepository.countByAdministrativeClassId(ac.getId()));
        res.setCreatedAt(ac.getCreatedAt());
        return res;
    }
}
