"""Use only with a disposable local practice database."""
import os, uuid
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in (1440,390):
        page = browser.new_page(viewport={'width':width,'height':820},
                                is_mobile=width==390, has_touch=width==390)
        page.set_default_timeout(4500)
        page.goto('http://127.0.0.1:8787')
        def click(name):
            page.get_by_role('button',name=name,exact=True).click()
        def ready():
            page.wait_for_selector('.cabinet[open] #actions button:enabled, .classic[open] .c7-go:enabled',timeout=14000)
        expect(page.locator('#resume')).to_have_text('Play Classic 777')
        for i in range(18):
            if width==1440:
                page.locator('#all').click()
                item=page.locator('li button').nth(i)
            else:
                zone=[0,0,0,1,1,1,2,3,4,5,6,7,8,9,9,10,10,11][i]
                page.locator('.pin').nth(zone).click()
                item=page.locator('li button').nth([0,1,2,0,1,2,0,0,0,0,0,0,0,0,1,0,1,0][i])
            title=item.inner_text().split(' / ')[-1]
            item.click()
            if 8<=i<12:
                def table_click(selector):
                    with page.expect_response(lambda r:r.url.endswith('/api/practice') and r.request.method=='POST') as sent:
                        page.locator(selector).click()
                    response=sent.value
                    assert response.ok,response.status
                    return response
                def phase(hand):
                    expect(page.locator('main')).to_have_attribute('data-phase',hand['phase'],timeout=14000)
                click('Normal speed')
                page.locator('[data-seat="0"]').click()
                before=int(round(float(page.locator('#bank b').inner_text().replace(',',''))*100))
                response=table_click('#go')
                hand=response.json()
                assert hand['id']==str(i-4)+'-0' and hand['stake']==5000
                phase(hand)
                if hand.get('actions'):
                    assert hand['dealer'][1] is None
                    page.reload()
                    click('Resume '+title)
                    phase(hand)
                    click('Normal speed')
                doubled=False
                while hand.get('actions'):
                    action='pass' if hand['phase']=='insurance' else 'stand'
                    if action=='stand' and not doubled:
                        page.locator('.actions [data-act=blind]').click()
                        action='double'
                        doubled=True
                    response=table_click('.actions [data-act='+action+']')
                    hand=response.json()
                    phase(hand)
                    if action=='double':
                        assert hand['move']=='blindDouble' and hand['stake']==7500
                        if hand.get('actions'):
                            assert hand['available']==before-7500
                            assert hand['groups'][0][0]['cards'][2] is None
                        print(width,title,'blind double verified',flush=True)
                assert hand['available']==before-hand['stake']+hand['gross']
                expect(page.locator('#bank b')).to_have_text(format(hand['available']/100,',.2f'))
                assert page.locator('main').evaluate('el=>el.scrollWidth<=el.clientWidth+1')
                if i==11: expect(page.locator('#shoestr')).to_contain_text('52 / 52')
                click('Results')
                expect(page.locator('#inside')).to_contain_text('Seat 3')
                click('Close')
                print(width,title,'two seats settled',flush=True)
                click('Floor')
                expect(page.locator('#resume')).to_have_text('Play Classic 777',timeout=14000)
                continue
            ready()
            if i==0:
                expect(page.locator('.classic')).to_have_attribute('aria-label','BBT Classic 777')
                expect(page.locator('.c7-drums canvas')).to_have_count(3)
                assert page.locator('.classic').evaluate('el=>el.scrollWidth<=el.clientWidth')
                click('Increase lines')
                click('Decrease bet')
                expect(page.locator('[data-stake]')).to_have_text('1.50')
                click('Paytable')
                expect(page.locator('.c7-map button')).to_have_count(27)
                click('Play lines 1 to 27')
                page.get_by_label('Bet per line',exact=True).select_option(label="5.00")
                expect(page.locator('[data-stake]')).to_have_text('135.00')
            else:
                assert page.locator('#title').inner_text()==title
            if i>=15:
                expect(page.locator('.vp tbody tr')).to_have_count([9,10,11][i-15])
                page.get_by_label('Coin value',exact=True).select_option('25')
                click('Bet Max')
                expect(page.locator('.vp-cost')).to_have_text('1.25')
                expect(page.locator('.vp tbody tr:first-child .vp-active')).to_have_text('4,000')
                click('Credits ⇄')
                expect(page.locator('.vp tbody tr:first-child .vp-active')).to_have_text('1,000.00')
                click('bbtUSD ⇄')
            click('Spin' if i<6 else 'Red' if i<8 else 'Roll' if i==12 else 'Player' if i==14 else 'Deal')
            ready()
            if i==0:
                digits=page.locator('.classic').get_attribute('data-fps')
                print(width,'Classic 777 animation',page.locator('.c7-drums > div').first.get_attribute('data-engine'),
                      'fps',digits,'max frame interval',page.locator('.classic').get_attribute('data-max-gap'),flush=True)
                assert digits and float(digits)>0
                expect(page.locator('[data-status]')).to_contain_text('Net')
                assert page.evaluate('''async()=>{const a=new Image();a.src="cabinets.webp";await a.decode();return a.naturalWidth===1024}''')
            if i in (6,7):
                page.get_by_label("Bet type").select_option("Corner")
                page.get_by_label("Selection",exact=True).select_option("Corner 1/2/4/5")
                click("Place bet")
                ready()
                expect(page.locator("#message")).to_contain_text("Corner 1/2/4/5")
            if i==13:
                click('Bet 1')
                ready()
                expect(page.locator('#message')).to_contain_text('Pot 4 bbtUSD')
                credits=page.locator('#balance').inner_text()
                page.reload()
                click('Resume '+title)
                ready()
                expect(page.locator('#message')).to_contain_text('Flop')
                expect(page.locator('#balance')).to_have_text(credits)
            if i>=15:
                cards=page.locator('#table button')
                expect(cards).to_have_count(5)
                expect(page.locator('#table [aria-pressed=true]')).to_have_count(0)
                hand=cards.all_inner_texts()
                cards.first.click()
                cards.last.click()
                credits=page.locator('#balance').inner_text()
                page.reload()
                click('Resume '+title)
                ready()
                assert page.locator('#title').inner_text()==title
                expect(page.locator('.vp-cost')).to_have_text('1.25')
                expect(page.get_by_label('Coin value',exact=True)).to_be_disabled()
                assert cards.all_inner_texts()==hand
                assert page.locator('#balance').inner_text()==credits
                assert page.locator('#table [aria-pressed=true]').all_inner_texts()==[hand[0],hand[4]]
                click('Draw')
                ready()
                expect(page.locator('.vp .piece.card')).to_have_count(5)
                assert cards.all_inner_texts()[::4]==hand[::4]
            for _ in range(100):
                if i==0 or any(x in page.locator('#message').inner_text() for x in ['Lost','Returned','Push']): break
                click('Stand' if i<12 else 'Roll' if i==12 else 'Check')
                ready()
            else: raise AssertionError(title)
            if i==12:
                click("Field")
                ready()
                expect(page.locator("#message")).to_contain_text("Field")
            if i==13:
                click('Challenge')
                ready()
                for street in range(4):
                    opts=page.locator('#actions button').all_inner_texts()
                    click('Raise 2' if 'Raise 2' in opts else 'Check')
                    ready()
                expect(page.locator('#message')).to_contain_text('Showdown')
            assert page.locator('.classic' if i==0 else '.cabinet').evaluate('el=>el.scrollWidth<=el.clientWidth')
            print(width,title,flush=True)
            click('Floor')
            expect(page.locator('.cabinet')).not_to_be_visible()
        # Simulate a lost response after the Worker already settled a spin.
        click('Play Classic 777')
        ready()
        settled=[]
        def disconnect(route):
            response=route.fetch()
            assert response.ok
            settled.append(response.json())
            route.abort()
        page.route('**/api/practice',disconnect,times=1)
        click('Spin')
        expect(page.locator('[data-status]')).to_contain_text('interrupted')
        page.reload()
        click('Recover last play')
        ready()
        assert page.locator('[data-credit]').inner_text()==f"{settled[0]['available']/100:,.2f}"
        assert page.locator('[data-paid]').inner_text()==f"{settled[0]['gross']/100:,.2f}"
        assert page.evaluate("localStorage.getItem('bbt.floor.pending')") is None
        print(width,'settled spin recovered',flush=True)
        click('Floor')
        click('Play Cloverforge')
        forge=page.locator('.forge')
        expect(forge).to_be_visible(timeout=12000)
        expect(forge.locator('[data-cost]')).to_have_text('0.88')
        before=settled[0]['available']
        settled.clear()
        page.route('**/api/practice',disconnect,times=1)
        click('Spin')
        expect(forge.locator('[data-event]')).to_contain_text('Interrupted',timeout=12000)
        assert settled[0]['stake']==88
        page.reload()
        click('Recover last play')
        expect(forge).to_be_visible(timeout=12000)
        expect(forge.locator('[data-credit]')).to_have_text(f"{settled[0]['available']/100:,.2f}")
        assert page.evaluate("localStorage.getItem('bbt.floor.pending')") is None
        result=settled[0]
        for step in range(1,13):
            if 'gross' in result:break
            move=result['actions'][0]
            with page.expect_response(lambda r:r.url.endswith('/api/practice') and r.request.method=='POST') as response:
                if move=='Free':click('Free spin')
                elif move.startswith('Pick'):click('Ingot 1')
                else:click('Rune '+str(int(move[-1])+1))
            result=response.value.json()
            expect(forge).to_have_attribute('data-sequence',str(step),timeout=14000)
            expect(forge.locator('[data-event]')).not_to_contain_text('Interrupted')
        assert before-88+result['gross']==result['available']
        expect(forge.locator('[data-return]')).to_have_text(f"{result['gross']/100:,.2f}")
        print(width,'Cloverforge recovered after a dropped response',flush=True)
        click('Floor')
        for game,name in [('0-4','Department of War Chest'),('0-5','Earth’s Last Stand')]:
            expect(page.locator('#resume')).to_have_text('Play Classic 777')
            click('All 21 stations')
            click('Slots / '+name)
            expect(page.locator('h1')).to_have_text(name)
            click('Cinematic')
            page.locator('#stake').select_option('25')
            before=result['available']
            settled.clear()
            page.route('**/api/practice',disconnect,times=1)
            page.locator('#spin').click()
            expect(page.locator('#msg')).to_contain_text('Interrupted')
            result=settled[0]
            assert result['id']==game and result['stake']==25
            page.reload()
            click('Recover last play')
            expect(page.locator('h1')).to_have_text(name)
            if 'gross' not in result:
                with page.expect_response(lambda r:r.url.endswith('/api/practice') and r.request.method=='POST',timeout=30000) as pick:
                    page.locator('#climb:enabled').click(timeout=25000)
                result=pick.value.json()
            expect(page.locator('#spin')).to_be_enabled(timeout=90000)
            assert before-25+result['gross']==result['available']
            expect(page.locator('#balance')).to_have_text(f"{result['available']/100:,.2f}")
            assert page.evaluate("localStorage.getItem('bbt.floor.pending')") is None
            click('Floor')
            print(width,name,'lost response recovered',flush=True)
        page.close()
    # Device-local registration, wallet isolation and restoration after logout.
    page=browser.new_page(viewport={'width':390,'height':844})
    page.set_default_timeout(8000)
    page.goto('http://127.0.0.1:8787')
    def press(name):
        page.get_by_role('button',name=name,exact=True).click()
    press('Join / Sign in')
    page.locator('#alias').fill('Orbit One')
    page.locator('#reduce').check()
    press('Create player')
    key=page.locator('.profile input[readonly]').input_value()
    assert len(key)==64
    press('Continue to floor')
    expect(page.locator('#player')).to_have_text('Orbit One')
    expect(page.locator('body')).to_have_class('quiet')
    press('All 21 stations')
    page.locator('li button').nth(15).click()
    expect(page.locator('#balance')).to_have_text('5,000.00 bbtUSD')
    press('Deal')
    expect(page.locator('#balance')).to_have_text('4,999.00 bbtUSD')
    hand=page.locator('#table button').all_inner_texts()
    assert len(hand)==5
    press('Floor')
    press('Orbit One')
    press('Sign out')
    expect(page.locator('#resume')).to_have_text('Play Classic 777')
    press('Join / Sign in')
    page.locator('#secret').fill('0'*64)
    press('Sign in')
    expect(page.locator('.profile [role=status]')).to_have_text('Key not recognized.')
    page.locator('#secret').fill(key)
    press('Sign in')
    press('Resume Jacks or Better')
    expect(page.locator('#balance')).to_have_text('4,999.00 bbtUSD')
    assert hand==page.locator('#table button').all_inner_texts()
    press('Draw')
    expect(page.locator('.piece.card')).to_have_count(5)
    press('Floor')
    press('Orbit One')
    page.locator('#alias').fill('Orbit Two')
    page.locator('#reduce').uncheck()
    press('Save profile')
    expect(page.locator('#player')).to_have_text('Orbit Two')
    press('All 21 stations')
    page.locator('li button').nth(6).click()
    press('Red')
    expect(page.locator('.pocket')).to_have_count(1)
    assert page.locator('.pocket').inner_text() in page.locator('#message').inner_text()
    print('Profile, recovery, account isolation and result tiles passed',flush=True)
    page.close()
    browser.close()
    api=p.request.new_context(base_url='http://127.0.0.1:8787')
    path='/api/practice'
    headers={'X-Practice':'1','Origin':'http://127.0.0.1:8787','Idempotency-Key':str(uuid.uuid4())}
    data={'id':'0-0','step':0,'action':'Spin'}
    assert api.post(path,headers={**headers,'Origin':'https://example.invalid'},data=data).status==403
    before=api.get(path,headers=headers).json()['available']
    first=api.post(path,headers=headers,data=data).json()
    assert first==api.post(path,headers=headers,data=data).json()
    assert first['available']==before-100+first['gross']
    print('Replay and origin checks passed')
    def play(body):
        h={**headers,'Idempotency-Key':str(uuid.uuid4())}
        res=api.post(path,headers=h,data=body)
        assert res.ok, res.status
        return h,res.json()
    for attempt in range(20):
        before=api.get(path,headers=headers).json()['available']
        _,hand=play({'id':'4-0','step':0,'action':'Deal','bets':[0,0,5,0,0]})
        if 'actions' not in hand: continue
        if hand['phase']=='insurance':
            _,hand=play({'id':'4-0','step':1,'round':hand['round'],'action':'pass'})
            if 'actions' not in hand: continue
        body={'id':'4-0','round':hand['round'],'step':hand['step'],'action':'double'}
        h,end=play(body)
        assert end['stake']==1000 and end['available']==before-1000+end['gross']
        assert api.post(path,headers=h,data=body).json()==end
        stale={**headers,'Idempotency-Key':str(uuid.uuid4())}
        assert api.post(path,headers=stale,data=body).status==409
        assert api.get(path,headers=headers).json()=={'active':None,'available':end['available']}
        print('Double down settled once, replay matched, stale action rejected')
        break
    else: raise AssertionError('No playable blackjack hand')
    for finish in ('Fold','Bet 1'):
        before=api.get(path,headers=headers).json()['available']
        _,hand=play({'id':'9-0','step':0,'action':'Deal'})
        for action in ['Bet 1']*3+[finish]:
            body={'id':'9-0','round':hand['round'],'step':hand['step'],'action':action}
            h,hand=play(body)
            assert api.post(path,headers=h,data=body).json()==hand
            assert hand['available']==before-hand['stake']+hand.get('gross',0)
        assert hand['stake']==(400 if finish=='Fold' else 500)
        assert hand['gross'] in (0,hand['stake'],2*hand['stake'])
        if finish=='Fold': assert hand['gross']==0
        assert api.get(path,headers=headers).json()['active'] is None
    print('Bet replay, fold and showdown balances passed')
