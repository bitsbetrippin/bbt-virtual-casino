"""Exercise only isolated, disposable passkeys. Defaults to the loopback fixture."""
import os, uuid
from playwright.sync_api import sync_playwright, expect

build=os.getenv('VERIFY_RELEASE','local')
live=build!='local'
origin='https://casino.bitsbetrippin.io' if live else 'https://localhost:8443'
if live and (len(build)!=40 or any(c not in '0123456789abcdef' for c in build)):
    raise ValueError('Expected a release commit')
with sync_playwright() as p:
    browser=p.chromium.launch()
    owners=[]
    for width in (1440,390):
        context=browser.new_context(viewport={'width':width,'height':860},
            is_mobile=width==390, has_touch=width==390,ignore_https_errors=not live)
        page=context.new_page()
        page.set_default_timeout(14000)
        client=context.new_cdp_session(page)
        client.send('WebAuthn.enable')
        client.send('WebAuthn.addVirtualAuthenticator',{'options':{
            'protocol':'ctap2','ctap2Version':'ctap2_1','transport':'internal',
            'hasResidentKey':True,'hasUserVerification':True,
            'isUserVerified':True,'automaticPresenceSimulation':True}})
        def click(name):
            page.get_by_role('button',name=name,exact=True).click()
        def ready():
            page.wait_for_selector('.cabinet[open] #actions button:enabled, .classic[open] .c7-go:enabled',timeout=14000)
        def api(path, body=None, extra=None):
            headers={'X-Casino':'1','Origin':origin,**(extra or {})}
            if body is None: return context.request.get(origin+'/api/'+path,headers=headers)
            return context.request.post(origin+'/api/'+path,headers=headers,data=body)
        info=api('health').json()
        assert info['play'] and info['identity']=='passkey' and info['build']==build
        assert api('practice').status==404 and api('game/profile').status==401
        assert context.request.get(origin+'/practice.toml').status==404
        assert context.request.get(origin+'/profile.js').status==404
        assert api('auth/options',{'action':'login'},{'Origin':'https://other.invalid'}).status==403
        print(width,'verified release, anonymous boundary and origin',flush=True)
        response=page.goto(origin+'/')
        assert response.ok and page.url==origin+'/'
        assert 'frame-ancestors' in response.headers['content-security-policy']
        assert page.locator('header a').get_attribute('href')=='https://bitsbetrippin.io/games.html'
        assert page.evaluate('async()=>{const i=document.querySelector("main img");await i.decode();return i.naturalWidth>0}')
        assert page.locator('#secret').count()==0
        def assertion():
            with page.expect_response(lambda r:r.url==origin+'/api/auth/finish') as result:
                click('Sign in with passkey')
            assert result.value.ok, result.value.status
        click('Join / Sign in')
        with page.expect_response(lambda r:r.url==origin+'/api/auth/finish') as creation:
            click('Create a passkey')
        assert creation.value.ok, creation.value.status
        expect(page.locator('.profile [role=status]')).to_contain_text('Passkey saved')
        assert api('game/profile').status==401
        assertion()
        page.locator('#alias').fill('Release Test')
        page.locator('#reduce').check()
        click('Create player')
        expect(page.locator('#player')).to_have_text('Release Test')
        expect(page.locator('body')).to_have_class('quiet')
        owner=api('game/profile').json()['id']
        assert owner not in owners
        owners.append(owner)
        headers={'X-Player':owner}
        def wallet():
            response=api('game',extra=headers)
            assert response.ok, response.status
            return response.json()
        assert wallet()=={'available':500000,'active':None}
        again=api('game/profile',{'op':'register','owner':owner,'name':'Unused'})
        assert again.ok and again.json()['name']=='Release Test' and wallet()['available']==500000
        assert api('game',extra={'X-Player':owners[0] if len(owners)>1 else 'unrelated'}).status==409
        assert api('game/profile',{'op':'save','owner':'unrelated','name':'Other'}).status==409
        click('Release Test')
        page.locator('#reduce').uncheck()
        page.locator('#alias').fill('Release Verified')
        click('Save profile')
        expect(page.locator('#player')).to_have_text('Release Verified')
        print(width,'credential verified, profile edited, grant once and wallet isolated',flush=True)
        def logout():
            token=next(c for c in context.cookies() if c['name']=='__Host-orbit-session')
            assert token['httpOnly'] and token['secure'] and token['sameSite']=='Strict' and token['path']=='/'
            assert '__Host-orbit' not in page.evaluate('document.cookie')
            click('Release Verified')
            click('Sign out')
            expect(page.locator('#player')).to_have_text('Join / Sign in')
            assert api('game/profile').status==401
            assert api('game/profile',extra={'Cookie':token['name']+'='+token['value']}).status==401
        def play(body,key=None):
            return api('game',body,{**headers,'Idempotency-Key':key or str(uuid.uuid4())})
        initial=play({'id':'10-0','step':0,'action':'Deal'}).json()
        assert initial['available']==499900 and initial['round']
        logout()
        click('Join / Sign in')
        assertion()
        click('Resume Jacks or Better')
        ready()
        assert api('game/profile').json()['id']==owner
        assert wallet()['active']['round']==initial['round']
        click('Draw')
        ready()
        assert wallet()['active'] is None
        click('Floor')
        key=str(uuid.uuid4())
        request={'id':'0-0','step':0,'action':'Spin','lines':4,'unit':25}
        before=wallet()['available']
        first=play(request,key).json()
        assert first['available']==before-100+first['gross']
        assert first==play(request,key).json()
        assert play({**request,'lines':3},key).status==409
        assert play({**request,'id':'0-1'},key).status==409
        assert wallet()['available']==first['available']
        print(width,'sign-out revoked, signed back in, open hand restored, retries reconciled',flush=True)
        last=[None]
        def receipt(response):
            if response.url==origin+'/api/game' and response.request.method=='POST' and response.ok:
                last[0]=response.json()
        page.on('response',receipt)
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
                    with page.expect_response(lambda r:r.url.endswith('/api/game') and r.request.method=='POST') as sent:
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
                req=response.request
                assert play(req.post_data_json,req.headers['idempotency-key']).json()==hand
                assert wallet()=={'active':None,'available':hand['available']}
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
            balance=wallet()['available']
            if i>=15:
                expect(page.locator('#balance')).to_have_text(f"{balance/100:,.2f} bbtUSD")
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
                assert last[0]['stake']==13500 and last[0]['unit']==500 and last[0]['lines']==27
                assert len(last[0]['stops'])==3
                expect(page.locator('[data-credit]')).to_have_text(f"{last[0]['available']/100:,.2f}")
                expect(page.locator('[data-paid]')).to_have_text(f"{last[0]['gross']/100:,.2f}")
                assert page.evaluate('''async()=>{const a=new Image();a.src="cabinets.webp";await a.decode();return a.naturalWidth===1024}''')
            if i in (6,7):
                balance=wallet()['available']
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
                opening=last[0]
                assert opening['stake']==125 and opening['available']==balance-125
                expect(page.locator('#balance')).to_have_text(f"{(balance-125)/100:,.2f} bbtUSD")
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
                with page.expect_response(lambda r:r.url==origin+'/api/game' and r.request.method=='POST') as draw:
                    click('Draw')
                ready()
                settled_hand=draw.value.json()
                assert settled_hand['round']==opening['round'] and settled_hand['stake']==125
                assert settled_hand['available']==balance-125+settled_hand['gross']
                expect(page.locator('#balance')).to_have_text(f"{settled_hand['available']/100:,.2f} bbtUSD")
                expect(page.locator('.vp-win')).to_have_text(f"{settled_hand['gross']/100:,.2f}")
                assert play(draw.value.request.post_data_json,draw.value.request.headers['idempotency-key']).json()==settled_hand
                print(width,title,'verified wallet, 1.25 debit, holds, reload, draw credit and idempotent retry',flush=True)
                expect(page.locator('.vp .piece.card')).to_have_count(5)
                assert cards.all_inner_texts()[::4]==hand[::4]
            for _ in range(100):
                if i==0 or any(x in page.locator('#message').inner_text() for x in ['Lost','Returned','Push']): break
                click('Stand' if i<12 else 'Roll' if i==12 else 'Check')
                ready()
            else: raise AssertionError(title)
            if i==12:
                balance=wallet()['available']
                click("Field")
                ready()
                expect(page.locator("#message")).to_contain_text("Field")
            if i==13:
                balance=wallet()['available']
                click('Challenge')
                ready()
                for street in range(4):
                    opts=page.locator('#actions button').all_inner_texts()
                    click('Raise 2' if 'Raise 2' in opts else 'Check')
                    ready()
                expect(page.locator('#message')).to_contain_text('Showdown')
            assert page.locator('.classic' if i==0 else '.cabinet').evaluate('el=>el.scrollWidth<=el.clientWidth')
            assert last[0] and 'gross' in last[0]
            assert last[0]['available'] == balance - last[0].get('stake',100) + last[0]['gross']
            assert wallet()['active'] is None and wallet()['available']==last[0]['available']
            print(width,title,'settled',flush=True)
            click('Floor')
            expect(page.locator('.cabinet')).not_to_be_visible()
        page.remove_listener('response',receipt)
        # Simulate a lost response after the Worker already settled a spin.
        click('Play Classic 777')
        ready()
        settled=[]
        def disconnect(route):
            response=route.fetch()
            assert response.ok
            settled.append(response.json())
            route.abort()
        page.route('**/api/game',disconnect,times=1)
        click('Spin')
        expect(page.locator('[data-status]')).to_contain_text('interrupted')
        page.reload()
        click('Recover last play')
        ready()
        assert page.locator('[data-credit]').inner_text()==f"{settled[0]['available']/100:,.2f}"
        assert page.locator('[data-paid]').inner_text()==f"{settled[0]['gross']/100:,.2f}"
        assert page.evaluate("key=>localStorage.getItem('bbt.floor.pending.'+key)",owner) is None
        print(width,'settled spin recovered',flush=True)
        click('Floor')
        click('Play Cloverforge')
        forge=page.locator('.forge')
        expect(forge).to_be_visible(timeout=12000)
        assert page.locator('[data-tour]').count()==0
        expect(page.locator('[data-cost]')).to_have_text('0.88')
        page.get_by_label('Denomination',exact=True).select_option('500')
        click('5×')
        expect(page.locator('[data-cost]')).to_have_text('2,200.00')
        page.get_by_label('Denomination',exact=True).select_option('5')
        click('2×')
        expect(page.locator('[data-cost]')).to_have_text('8.80')
        click('Paytable')
        expect(page.locator('.cf-pays canvas')).to_have_count(8)
        click('Close')
        before=wallet()['available']
        page.on('response',receipt)
        click('Spin')
        expect(forge).to_have_attribute('data-sequence','1',timeout=18000)
        expect(page.locator('[data-event]')).not_to_contain_text('Interrupted')
        print(width,'Cloverforge fps',forge.get_attribute('data-fps'),'peak gap',forge.get_attribute('data-gap'),flush=True)
        assert last[0]['id']=='0-3' and last[0]['stake']==880
        assert float(forge.get_attribute('data-fps'))>0
        for step in range(2,15):
            if not last[0].get('actions'):break
            move=last[0]['actions'][0]
            if move=='Free':click('Free spin')
            elif move.startswith('Pick'):click('Ingot 1')
            else:click('Rune '+str(int(move[-1])+1))
            expect(forge).to_have_attribute('data-sequence',str(step),timeout=18000)
            expect(page.locator('[data-event]')).not_to_contain_text('Interrupted')
        assert wallet()['active'] is None
        assert before-880+last[0]['gross']==last[0]['available']==wallet()['available']
        expect(forge.locator('[data-credit]')).to_have_text(f"{last[0]['available']/100:,.2f}")
        expect(forge.locator('[data-return]')).to_have_text(f"{last[0]['gross']/100:,.2f}")
        assert api('game?pots=forge',extra=headers).json()['pots']['880']==last[0]['pot']
        print(width,'Cloverforge settled, pot and wallet reconciled',flush=True)
        click('Floor')
        page.remove_listener('response',receipt)
        for game,name in [('0-4','Department of War Chest'),('0-5','Earth’s Last Stand')]:
            before=wallet()['available']
            click('All 21 stations')
            click('Slots / '+name)
            expect(page.locator('h1')).to_have_text(name)
            expect(page.locator('#balance')).to_have_text(f"{before/100:,.2f}")
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            click('Sound off')
            expect(page.locator('#audio')).to_have_text('Sound on')
            click('Cinematic')
            page.locator('#stake').select_option('25')
            with page.expect_response(lambda r:r.url==origin+'/api/game' and r.request.method=='POST') as sent:
                page.locator('#spin').click()
            first=sent.value.json()
            assert first['id']==game and first['stake']==25
            assert play(sent.value.request.post_data_json,sent.value.request.headers['idempotency-key']).json()==first
            final=first
            if first.get('actions'):
                page.reload()
                click('Resume '+name)
                with page.expect_response(lambda r:r.url==origin+'/api/game' and r.request.method=='POST',timeout=45000) as pick:
                    page.locator('#climb:enabled').click(timeout=30000)
                final=pick.value.json()
            expect(page.locator('#spin')).to_be_enabled(timeout=90000)
            after=before-25+final['gross']
            assert wallet()=={'active':None,'available':after}
            assert api('game?pots=twin',extra=headers).json()['pots'][game+':25']==first['pot']
            expect(page.locator('#balance')).to_have_text(f"{after/100:,.2f}")
            expect(page.locator('#win')).to_have_text(f"{final['gross']/100:,.2f}")
            click('Floor')
            expect(page.locator('#player')).to_have_text('Release Verified')
            print(width,name,'sound, spin, retry, progress and settlement verified',flush=True)
        logout()
        print(width,'all 21 complete, signed out',flush=True)
        context.close()
    browser.close()
