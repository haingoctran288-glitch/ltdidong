package com.unistudent.api.service;

import com.unistudent.api.dto.SubjectRequest;
import com.unistudent.api.dto.SubjectResponse;
import com.unistudent.api.entity.Department;
import com.unistudent.api.entity.Subject;
import com.unistudent.api.exception.AuthException;
import com.unistudent.api.repository.CourseClassRepository;
import com.unistudent.api.repository.DepartmentRepository;
import com.unistudent.api.repository.SubjectRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;

@Service
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final DepartmentRepository departmentRepository;
    private final CourseClassRepository courseClassRepository;

    public SubjectService(
            SubjectRepository subjectRepository,
            DepartmentRepository departmentRepository,
            CourseClassRepository courseClassRepository) {
        this.subjectRepository = subjectRepository;
        this.departmentRepository = departmentRepository;
        this.courseClassRepository = courseClassRepository;
    }

    @Transactional(readOnly = true)
    public List<SubjectResponse> getSubjects(Long departmentId) {
        return subjectRepository.findAllByOrderByIdAsc()
                .stream()
                .filter(s -> departmentId == null || (s.getDepartment() != null && departmentId.equals(s.getDepartment().getId())))
                .map(SubjectService::toResponse)
                .toList();
    }

    @Transactional
    public SubjectResponse createSubject(SubjectRequest req) {
        String code = req.getCode().trim().toUpperCase();
        if (subjectRepository.existsByCodeIgnoreCase(code)) {
            throw new AuthException(HttpStatus.CONFLICT, "SUBJECT_CODE_EXISTS", "Mã môn học đã tồn tại");
        }
        Department dept = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));

        Subject s = new Subject();
        s.setCode(code);
        s.setName(req.getName().trim());
        s.setCredits(req.getCredits());
        s.setDepartment(dept);
        s.setStatus("active");
        s.setCreatedAt(Instant.now());
        s.setUpdatedAt(Instant.now());
        s = subjectRepository.saveAndFlush(s);
        return toResponse(s);
    }

    @Transactional
    public SubjectResponse updateSubject(Long id, SubjectRequest req) {
        Subject s = subjectRepository.findWithDetailsById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "SUBJECT_NOT_FOUND", "Không tìm thấy môn học"));

        String code = req.getCode().trim().toUpperCase();
        if (subjectRepository.existsByCodeIgnoreCaseAndIdNot(code, id)) {
            throw new AuthException(HttpStatus.CONFLICT, "SUBJECT_CODE_EXISTS", "Mã môn học đã tồn tại");
        }
        Department dept = departmentRepository.findById(req.getDepartmentId())
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "DEPT_NOT_FOUND", "Không tìm thấy Khoa / Viện"));

        s.setCode(code);
        s.setName(req.getName().trim());
        s.setCredits(req.getCredits());
        s.setDepartment(dept);
        s.setUpdatedAt(Instant.now());
        s = subjectRepository.saveAndFlush(s);
        return toResponse(s);
    }

    @Transactional
    public void deleteSubject(Long id) {
        Subject s = subjectRepository.findById(id)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "SUBJECT_NOT_FOUND", "Không tìm thấy môn học"));

        if (courseClassRepository.countBySubjectId(id) > 0) {
            throw new AuthException(HttpStatus.CONFLICT, "SUBJECT_IN_USE", "Không thể xóa môn học đang có lớp học phần");
        }
        try {
            subjectRepository.delete(s);
            subjectRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new AuthException(HttpStatus.CONFLICT, "SUBJECT_IN_USE", "Không thể xóa môn học đang được sử dụng trong lịch học");
        }
    }

    public static SubjectResponse toResponse(Subject s) {
        SubjectResponse res = new SubjectResponse();
        res.setId(s.getId());
        res.setCode(s.getCode());
        res.setName(s.getName());
        res.setCredits(s.getCredits());
        if (s.getDepartment() != null) {
            res.setDepartmentId(s.getDepartment().getId());
            res.setDepartmentName(s.getDepartment().getName());
        }
        res.setStatus(s.getStatus());
        return res;
    }
}
