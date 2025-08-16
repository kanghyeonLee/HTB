<?php
class MinerController 
{
    public function show($router, $params) 
    {   
        $miner_id = $params[0];
        include("./miners/${miner_id}"); // 사용자 입력값을 토대로 include
        if (empty($minerLog))
        {
            return $router->abort(400);
        }
        return $router->view('miner', ['log' => $minerLog]);
    }
}