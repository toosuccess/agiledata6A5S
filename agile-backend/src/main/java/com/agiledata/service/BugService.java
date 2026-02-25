package com.agiledata.service;

import com.agiledata.entity.BugInfo;
import com.agiledata.mapper.BugMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Calendar;
import java.util.Date;
import java.util.List;

@Service
public class BugService {

    @Autowired
    private BugMapper bugMapper;

    public List<BugInfo> getBugList(String bugOwner) {
        List<BugInfo> bugList = bugMapper.getBugList(bugOwner);
        
        // 对每个bug计算正确的bugDurationMinExclHoliday
        for (BugInfo bug : bugList) {
            if (bug.getCreateDate() != null) {
                Date resolveDate = bug.getResolveDate();
                if (resolveDate == null) {
                    resolveDate = new Date(); // 使用当前时间
                }
                
                int duration = calculateBugDuration(bug.getCreateDate(), resolveDate);
                bug.setBugDurationMinExclHoliday(duration);
            }
        }
        
        return bugList;
    }

    private int calculateBugDuration(Date startDate, Date endDate) {
        if (startDate == null || endDate == null) {
            return 0;
        }

        // 确保开始时间不晚于结束时间
        if (startDate.after(endDate)) {
            return 0;
        }

        Calendar startCal = Calendar.getInstance();
        startCal.setTime(startDate);
        Calendar endCal = Calendar.getInstance();
        endCal.setTime(endDate);

        int totalMinutes = 0;

        // 计算每一天的工作时间（排除节假日和周末）
        while (!startCal.after(endCal)) {
            // 检查是否是工作日（周一到周五）
            int dayOfWeek = startCal.get(Calendar.DAY_OF_WEEK);
            if (dayOfWeek != Calendar.SATURDAY && dayOfWeek != Calendar.SUNDAY) {
                // 检查是否是节假日（这里简化处理，实际项目中应该从数据库或配置文件获取）
                if (!isHoliday(startCal.getTime())) {
                    // 计算当天的工作分钟数
                    int dayMinutes = calculateDayMinutes(startCal.getTime(), startDate, endDate);
                    totalMinutes += dayMinutes;
                }
            }

            // 移动到下一天
            startCal.add(Calendar.DAY_OF_MONTH, 1);
        }

        return totalMinutes;
    }

    // 简单的节假日检查方法（实际项目中应该从数据库或配置文件获取）
    private boolean isHoliday(Date date) {
        // 这里只是一个简化的实现，实际项目中应该有完整的节假日数据
        return false;
    }

    // 计算当天的工作分钟数
    private int calculateDayMinutes(Date currentDate, Date startDate, Date endDate) {
        Calendar currentCal = Calendar.getInstance();
        currentCal.setTime(currentDate);
        
        Calendar startCal = Calendar.getInstance();
        startCal.setTime(startDate);
        
        Calendar endCal = Calendar.getInstance();
        endCal.setTime(endDate);
        
        // 设置工作时间范围（9:00-18:00，中间1小时午休）
        Calendar workStart = Calendar.getInstance();
        workStart.setTime(currentDate);
        workStart.set(Calendar.HOUR_OF_DAY, 9);
        workStart.set(Calendar.MINUTE, 0);
        workStart.set(Calendar.SECOND, 0);
        workStart.set(Calendar.MILLISECOND, 0);
        
        Calendar workEnd = Calendar.getInstance();
        workEnd.setTime(currentDate);
        workEnd.set(Calendar.HOUR_OF_DAY, 18);
        workEnd.set(Calendar.MINUTE, 0);
        workEnd.set(Calendar.SECOND, 0);
        workEnd.set(Calendar.MILLISECOND, 0);
        
        Calendar lunchStart = Calendar.getInstance();
        lunchStart.setTime(currentDate);
        lunchStart.set(Calendar.HOUR_OF_DAY, 12);
        lunchStart.set(Calendar.MINUTE, 0);
        lunchStart.set(Calendar.SECOND, 0);
        lunchStart.set(Calendar.MILLISECOND, 0);
        
        Calendar lunchEnd = Calendar.getInstance();
        lunchEnd.setTime(currentDate);
        lunchEnd.set(Calendar.HOUR_OF_DAY, 13);
        lunchEnd.set(Calendar.MINUTE, 0);
        lunchEnd.set(Calendar.SECOND, 0);
        lunchEnd.set(Calendar.MILLISECOND, 0);
        
        // 计算当天的实际开始和结束时间
        Date actualStart = startDate;
        if (currentCal.get(Calendar.DAY_OF_YEAR) != startCal.get(Calendar.DAY_OF_YEAR) || 
            currentCal.get(Calendar.YEAR) != startCal.get(Calendar.YEAR)) {
            actualStart = workStart.getTime();
        }
        
        Date actualEnd = endDate;
        if (currentCal.get(Calendar.DAY_OF_YEAR) != endCal.get(Calendar.DAY_OF_YEAR) || 
            currentCal.get(Calendar.YEAR) != endCal.get(Calendar.YEAR)) {
            actualEnd = workEnd.getTime();
        }
        
        // 确保实际时间在工作时间范围内
        if (actualStart.before(workStart.getTime())) {
            actualStart = workStart.getTime();
        }
        if (actualEnd.after(workEnd.getTime())) {
            actualEnd = workEnd.getTime();
        }
        
        // 计算上午工作时间
        Date morningEnd = lunchStart.getTime();
        if (actualStart.after(morningEnd)) {
            morningEnd = actualStart;
        }
        if (actualEnd.before(morningEnd)) {
            morningEnd = actualEnd;
        }
        long morningMinutes = (morningEnd.getTime() - actualStart.getTime()) / (1000 * 60);
        
        // 计算下午工作时间
        Date afternoonStart = lunchEnd.getTime();
        if (actualEnd.before(afternoonStart)) {
            afternoonStart = actualEnd;
        }
        if (actualStart.after(afternoonStart)) {
            afternoonStart = actualStart;
        }
        long afternoonMinutes = (actualEnd.getTime() - afternoonStart.getTime()) / (1000 * 60);
        
        return (int) (morningMinutes + afternoonMinutes);
    }
}