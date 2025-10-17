// 简化的RLS策略检查脚本
require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkRLSSimple() {
  console.log('🔍 检查RLS策略状态...\n');
  
  try {
    // 首先创建一个测试用户
    console.log('1. 创建测试用户...');
    const testUserId = '00000000-0000-0000-0000-000000000001';
    
    // 尝试插入测试用户（如果不存在）
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('id', testUserId)
      .single();
    
    if (!existingUser) {
      const { error: userError } = await supabase
        .from('users')
        .insert({
          id: testUserId,
          email: 'test@example.com',
          name: '测试用户'
        });
      
      if (userError) {
        console.error('创建测试用户失败:', userError);
      } else {
        console.log('✅ 测试用户创建成功');
      }
    } else {
      console.log('✅ 测试用户已存在');
    }
    
    // 测试categories表INSERT
    console.log('\n2. 测试Categories表INSERT...');
    try {
      const { data: insertResult, error: insertError } = await supabase
        .from('categories')
        .insert({
          user_id: testUserId,
          name: '测试分类_' + Date.now(),
          type: 'expense',
          icon: 'test',
          color: '#FF0000'
        })
        .select();
      
      if (insertError) {
        console.error('❌ Categories INSERT失败:', insertError);
        console.log('错误代码:', insertError.code);
        console.log('错误消息:', insertError.message);
        
        if (insertError.code === '42501') {
          console.log('🚨 这是RLS策略违规错误！');
        }
      } else {
        console.log('✅ Categories INSERT成功:', insertResult);
        
        // 清理测试数据
        if (insertResult && insertResult.length > 0) {
          await supabase.from('categories').delete().eq('id', insertResult[0].id);
          console.log('🧹 测试数据已清理');
        }
      }
    } catch (error) {
      console.error('Categories INSERT测试出错:', error);
    }
    
    // 测试platforms表INSERT
    console.log('\n3. 测试Platforms表INSERT...');
    try {
      const { data: insertResult, error: insertError } = await supabase
        .from('platforms')
        .insert({
          user_id: testUserId,
          name: '测试平台_' + Date.now(),
          type: 'bank',
          icon: 'test',
          color: '#00FF00'
        })
        .select();
      
      if (insertError) {
        console.error('❌ Platforms INSERT失败:', insertError);
        console.log('错误代码:', insertError.code);
        console.log('错误消息:', insertError.message);
        
        if (insertError.code === '42501') {
          console.log('🚨 这是RLS策略违规错误！');
        }
      } else {
        console.log('✅ Platforms INSERT成功:', insertResult);
        
        // 清理测试数据
        if (insertResult && insertResult.length > 0) {
          await supabase.from('platforms').delete().eq('id', insertResult[0].id);
          console.log('🧹 测试数据已清理');
        }
      }
    } catch (error) {
      console.error('Platforms INSERT测试出错:', error);
    }
    
    // 清理测试用户
    console.log('\n4. 清理测试用户...');
    await supabase.from('users').delete().eq('id', testUserId);
    console.log('🧹 测试用户已清理');
    
    console.log('\n📊 RLS状态检查完成');
    
  } catch (error) {
    console.error('检查RLS状态时出错:', error);
  }
}

checkRLSSimple();